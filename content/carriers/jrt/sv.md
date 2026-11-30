---
title: JRT spårning: JRT…MM-nummer, flygskanningar och DHL
description: Spåra ett JRT-paket (今日通, Jinritong) från Xiamen i Kina: JRT…MM-nummer, kinesiska och engelska flygskanningar, överlämning till DHL/UPS/FedEx/CTT och hjälp.
slug: jrt-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) är en gränsöverskridande speditör i Xiamen i Kina vars spårningsnummer består av `JRT`, tio siffror och `MM`. Klistra in ditt `JRT…MM`-nummer i rutan ovan för att följa paketet från Kina genom flygavgång, importtull och överlämning för slutleverans: JRT:s spårning kopierar DHL:s skanningar till Europa, UPS:s till USA och J&T Express Mexicos till Mexiko, medan linjerna till Spanien och Polen avslutas med CTT Express respektive InPost och dess FedEx-linje till Irland med FedEx.

## JRT spårningsnummer: så ser det ut

JRT:s egna fraktsedlar består av JRT, tio siffror och MM, totalt 15 tecken; JRT är initialerna för 今日通. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `JRT0000000000MM` | JRT, tio siffror och MM: en JRT-fraktsedel. |
| `JRT000000000MM` | Bara nio siffror: inte JRT:s format. Kontrollera om en siffra saknas. |
| `JRTO0000000000MM` | Bokstaven O efter JRT: Peek läser det som `JRT0000000000MM`, den enda form JRT:s spårning känner till. |
| `UP0000000000000000` | UP och sexton siffror: en avsändarreferens som kan hitta en JRT-order. Inget tyder på att bara JRT:s avsändare använder den. |
| `RR000000005CN` | Två bokstäver, nio siffror och CN: ett [China Post](carrier:china-post)-nummer, inte JRT:s. |

Mellanslag och små bokstäver spelar ingen roll i Peek. Hittar du inte numret? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number). JRT:s spårning hittar också en order med säljarens egen referens, skriven exakt som säljaren angav den, inklusive bindestreck.

**En länk med siffror i stället för ett namn.** JRT:s spårning ligger på en ren serveradress över okrypterad HTTP, inte på en webbdomän, och Peek känner inte till någon annan JRT-webbplats. En länk dit har den numeriska adressen där ett webbplatsnamn brukar stå, och innehåller `trackIndex.htm`, `documentCode=` och ett nummer eller en referens: du kan klistra in den i Peek som den är. Peek länkar inte självt till spårningen, eftersom en okrypterad HTTP-länk skulle skicka ditt nummer i klartext.

## JRT spårningsstatusar förklarade

Många av JRT:s rader är skrivna på kinesiska följt av JRT:s egen engelska, och Peek återger dem i sin helhet. I den ordning ett paket får dem:

| JRT säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `货物电子信息已经收到` | "The electronic cargo information has been received": säljaren har skapat ordern. Skrivs av Hualei (华磊), plattformen bakom JRT:s spårning, inte en skanning. | "Label created" |
| `Shipment information received` | Försändelsens data har nått JRT; ingen har skannat paketet än. | "Label created" |
| `到达收货点` | Anlänt till JRT:s mottagningsställe: första skanningen i JRT:s händer. | "Received by carrier" |
| `货物离开操作中心` | Paketet har lämnat JRT:s driftcenter. | "In transit" |
| `深圳集散中心 已收货` | JRT:s nav i Shenzhen har tagit emot paketet efter att det lämnade driftcentret och före flyget. Peek visar det på engelska: "Received at the Shenzhen distribution center". | "In transit" |
| `货物打包完成，已发往航司` | Packat och på väg till flygbolaget före flygningen. Peek visar det på engelska: "Goods packed and sent to the airline". | "In transit" |
| `抵达航司已起飞` | Hos flygbolaget, och planet har lyft från den flygplats raden anger. Peek visar "Arrived at the airline, flight departed". | "In transit" |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Överlämnat på flygplatsen, väntar på ett flyg. "Delivered" avser till flygplatsen, inte till dig. | "In transit" |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Exportklarerat i Kina, väntar på flyget den dag som står vid punkterna. | "In transit" |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Flyget har avgått. | "In transit" |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Landat. Pallarna bryts upp före tullbehandlingen. | "In transit" |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | På ankomstflygplatsen, väntar på upphämtning och importtull. | "At customs" |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Sorteringen på den flygplatsen går långsamt så upphämtningen är försenad, och JRT har bett om snabbare hantering. En försening, inte ett borttappat paket. | Ingen ny status: den föregående ligger kvar |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Importklarering pågår. | "At customs" |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Genom tullen och vidare med lastbil. | "In transit" |
| `已交服务商 Delivered to service provider` | Överlämnat till företaget som sköter slutleveransen. Inte levererat till dig. | "In transit" |

Vissa rader som JRT bara skriver på kinesiska visas i Peek med den engelska andra speditörer använder: `货物电子信息已经收到` som "The electronic cargo information has been received", `到达收货点` som "Arrived at the receiving point", `货物离开操作中心` som "Goods leave the operation center" och `快件操作完成` som "Shipment departed from facility". Flygplatsraden som bokar ett flyg, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, anger flygets dag i båda halvorna; Peek visar den som "Goods delivered to airport", eftersom flyget ännu inte gått. Tre rader till på enbart kinesiska kommer före flyget, alla "In transit": `分拣包裹已出库` som "Sorted parcel has left the warehouse" (efter driftcentret), `货物到达口岸，预计…号航班起飞` som "Arrived at the port, booked on a flight" (vid avgångshamnen, med flygets datum inklusive år vid punkterna) och `预计…号航班飞` som "Booked on a flight" (månad.dag vid punkterna).

På linjen till Europa kommer även tre senare rader enbart på kinesiska, och Peek visar dem på engelska, alla "In transit": `航班已抵达` som "Flight has arrived" (landningen på den angivna europeiska flygplatsen), `清关完成，中转德国中` som "Customs cleared, in transit to Germany" (förtullat på ankomstflygplatsen, på väg till överlämning i Tyskland) och `抵达德国，已交服务商` som "Arrived in Germany, handed to the delivering carrier" (överlämnat till leveransföretaget, exempelvis DHL; inte levererat till dig).

**Landvägen genom Kazakstan.** På JRT:s vägtransportlinje till Europa lämnar paketet Kina landvägen i stället för med flyg, med fem rader på enbart kinesiska som Peek visar på engelska, alla "In transit": `已装柜发车，待抵达新疆` som "Loaded into a container and on its way to Xinjiang" (efter navet i Shenzhen), `已抵达新疆，换装/报关，待出境` som "Arrived in Xinjiang for transloading and export declaration, waiting to leave China", `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` som "Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one" (väntan vid gränsen, inte ett förlorat paket), `已出境，哈萨克斯坦阿拉木图` som "Left China, Almaty, Kazakhstan" (över gränsen, i Almaty) och `哈俄边境，待办理手续进入俄罗斯` som "At the Kazakhstan–Russia border, awaiting the formalities to enter Russia" (gränsen till ett transitland, inte ditt lands tull).

**Rader på enbart engelska.** Andra JRT-rader kommer bara på engelska, alla "In transit" i Peek om inget annat anges:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: på väg mot flyget. `Domestic customs clearance completed` är Kinas exporttull, inte ditt lands tull.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: bokar ett flyg.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` eller `Estimated arrival date is …`, med datum vid punkterna: flyget är bokat.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: i luften.
- `Sorry, the second flight has been delayed and is expected to … land`: anslutningsflyget är försenat efter att det första lyfte; ny landningsdag står vid punkterna.
- `During transportation to …`, med mottagarlandet vid punkterna: på väg till det landet.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (flygbolagets ankomstavi), `Dismantling and picking up goods in progress`: landat, före tullen.
- `Customs clearance of the cargo is in progress` och `Arrived at customs clearance warehouse` (på tullagret i mottagarlandet): "At customs". Därefter `Customs clearance completed` eller `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` och `The goods have been handed over to the carrier`: på väg till eller överlämnat till leveransföretaget. Inte en leverans till dig.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (på JRT:s lager i mottagarlandet) och `It has been handed over to the service provider.` (till leveransföretaget, t.ex. FedEx): efter tull, inte en första skanning.
- `It has been transferred to the provider`: på flyglinjen till Spanien, efter transporten från Nederländerna, överlämnat till leveransföretaget. Varken en leverans till dig eller en första skanning.
- `returned shipment has been received by processing center`: det returnerade paketet är tillbaka på JRT:s center ("Returned to sender").

I `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` och `Sorry, the second flight has been delayed and is expected to … land` skrivs datum som månad.dag: 11.12 betyder 12 november.

**Rader med snedstreck.** På vissa paket binder JRT ihop kinesiska och engelska med snedstreck, alla "In transit" i Peek: `预计…航班/Flight scheduled for …` (flyget är bokat, med dagen i båda halvorna vid punkterna), `航班已启运/Package in transit to destination country` (i luften), `航班已落地，拆板中/Package arrived at destination country` (landat, före tull) och `货物已清关完成/Import customs clearance complete` (genom importtullen, före leveransföretagets första skanning). Före dem är `国内清关完成` Kinas exporttull, inte ditt lands tull ("In transit"). `预计配载航班…月…日,Expected flight on …`, med kommatecken i stället för snedstreck, anger flyget paketet ska lastas på, med dagen i båda halvorna vid punkterna (`11月11日` och `November 11th` för 11 november): flyget har ännu inte gått ("In transit"), och Peek tar inte den dagen som leveransdatum. `航班已起飞,The flight has taken off from the origin`, också med kommatecken: flyget har avgått ("In transit").

**DHL:s och FedEx:s rader.** Till Europa fortsätter spårningen med DHL:s skanningar, oftast med små bokstäver: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL har etikettens uppgifter: "Label created"), `shipment in transit to dhl` (på väg till DHL före flyget: "In transit"), `A preferred location was designated as a reception option for this shipment.` (platsen du valt för leverans, registrerad medan paketet ännu är på väg till DHL: ändrar inte statusen), `The shipment has been posted by the sender at the retail outlet` (JRT har lämnat in paketet hos ett Deutsche Post-ombud), `pick-up was successful.` (DHL har hämtat paketet efter JRT:s inlämning, inte en upphämtning av dig), `the shipment has been processed in the parcel center of origin` och `loaded to movement / tour vehicle` ("In transit"). Senare DHL-rader kopieras också: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` och `The shipment is being prepared for delivery in the delivery depot` (depån förbereder utkörningen, som inte startat ännu), alla "In transit"; `The shipment has been loaded onto the delivery vehicle` (ute på DHL:s leveransrunda: "Out for delivery"); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` eller `The recipient was not present. Please find more information here.` (leveransen misslyckades, och vid den första och sista formuleringen var ingen hemma; "Please find more information here" är texten på DHL:s hjälplänk) och `not delivered-bad address` (chauffören hittade inte adressen), alla "Delivery attempted"; `held for consignee collection` (lämnat hos ett utlämningsställe) och `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (lämnat hos en ParcelShop eller butik för dig att hämta), båda "Ready for pickup"; `shipment will be returned to origin-not ordered` (nekat som ej beställt) och `shipment will be returned to origin-bad address` (på väg tillbaka eftersom adressen inte hittades), båda "Returned to sender"; samt `the shipment has been successfully delivered` ("Delivered", eller "Returned to sender" när det följer efter en returrad eftersom paketet då nått avsändaren). Vissa paket börjar i stället med `Shipment information sent to FedEx`: etikettuppgifterna har gått till FedEx, som sköter slutleveransen ("Label created"). Spårningen kopierar sedan FedEx skanningar på engelska, som `Arrived at FedEx hub`, `Departed FedEx hub` och `On the way`, alla "In transit". FedEx `Delivery option requested, hold request received - check back later for shipment status` betyder att mottagaren bett FedEx hålla paketet och att FedEx mottagit begäran; paketet är fortfarande "In transit".

**JRT:s och UPS:s rader till USA.** På linjen till USA skriver JRT enbart på kinesiska, och Peek visar raderna på engelska, alla "In transit": `…号航班`, med flygets månad och dag vid punkterna (`10/22号航班` är 22 oktober), som "Booked on a flight"; `航班已飞` som "Flight has flown"; `航班抵达` som "Flight has arrived"; `提货中` som "Picking up the goods" (på flygplatsen efter landning och före tull); `清关完成，已提货，待交仓` som "Customs clearance completed, goods picked up, awaiting hand-over to the warehouse"; och `已交仓` som "Handed over to the warehouse", det vill säga leveransföretagets lager, före UPS första anläggningsskanning. Spårningen kopierar sedan UPS skanningar på kinesiska, vilka Peek visar på UPS egen engelska: `发件人已创建标签，但是 UPS 尚未收到包裹。` ("Shipper created a label, UPS has not received the package yet.": "Label created"); `等待递送至 UPS Access Point? 地点。` ("Awaiting delivery to a UPS Access Point location.", UPS notering att paketet ska till en UPS Access Point, vilket kan dyka upp före JRT:s första skanning; spårningen återger UPS registrerade varumärkestecken som ett frågetecken), som inte ändrar statusen; `抵达设施` ("Arrived at Facility"), `离开设施` ("Departed from Facility"), `UPS 设施处理` ("Processing at UPS Facility") och `已提取` ("Picked Up", mellan UPS anläggningsskanningar, inte en upphämtning av dig), alla "In transit"; `已装上递送车辆` ("Loaded on Delivery Vehicle") och `准备今天递送` ("Out For Delivery Today"), "Out for delivery"; samt `已递送` ("Delivered").

**J&T Express Mexicos rader till Mexiko.** På JRT:s linje till Mexiko kopierar spårningen efter tullen J&T Express Mexicos rader på spanska, med orten och J&T-anläggningen inom 【】-parenteser (här visat som 【…】), alla "In transit" i Peek fram till utkörningen: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (J&T:s kurir, namngiven vid punkterna, har hämtat det förtullade paketet: ett steg på vägen, varken paketets första skanning eller en upphämtning av dig; JRT:s spårning kan visa ¡ som ? och J&T:s telefonnummer kan följa), sedan `【…】Tu envío ha llegado a【…】` (kommit fram till en J&T-anläggning) och `【…】Tu envío ha salido de【…】con destino a【…】` (lämnat en J&T-anläggning för nästa). När paketet nått J&T-anläggningen som levererar det betyder `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` att J&T:s kurir, namngiven vid punkterna, är på väg hem till dig: "Out for delivery" (mer text kan följa efter meningen).

På linjen till Europa anges JRT:s egna rader i Pekingtid: 17:00 där är 09:00 i London och 10:00 i Berlin på vintern. DHL:s kopierade rader anges i stället i DHL:s lokala tid: de som börjar med `The shipment …`, `The international shipment …`, `the instruction data …` eller `A preferred location …`, fordon- och turraderna, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` och `shipment will be returned to origin …`. Peek läser en sådan rad som nämner en ort i Tyskland eller mottagarlandet i den ortens tid. Utan ort (en landskod intill raden anger ingen) läser det etikettdata och raderna om ursprungspaketcentret, exportpaketcentret och transporten till mottagarlandet i tysk tid, och resten i mottagarlandets tid (tysk tid om JRT:s post saknar destination). Peek läser UPS:s kopierade skanningar och varje rad placerad i USA i platsens lokala tid (UPS Access Point-notering bara när den anger en plats i USA). J&T Express Mexicos kopierade rader följer J&T:s klocka i Mexico City, 14 timmar efter Peking, och Peek läser dem så, medan JRT:s egna rader på samma sträcka förblir i Pekingtid.

## Vem levererar JRT-paket

**Till Europa** avslutas JRT:s linjer med DHL — utom FedEx-linjen till Irland (nedan), linjen till Spanien som slutar med CTT Express och linjen till Polen som slutar med InPost. På DHL-linjerna lämnar JRT in paketet hos ett Deutsche Post-ombud, och spårningen kopierar DHL:s skanningar. När JRT har lämnat in paketet innehåller posten DHL:s nummer i stället för JRT:s, men fortfarande inte linjens namn. När Peek kan avgöra att numret är DHL:s visar det "Delivery with DHL" med numret (eller "Announced to DHL, not received yet" medan DHL bara fått förhandsbeskedet utan egen skanning), och växlar över till DHL:s egen spårning när DHL har skannat paketet (mer nedan). Annars ber du säljaren om DHL:s nummer: DHL:s spårning följer paketet till leverans (se [DHL Paket](carrier:dhl) för dess nummer och statusar). På linjen till Spanien betyder `En tránsito internacional. Pendiente de recepción en CTT Express` att CTT Express har fått besked om att paketet är på väg men ännu inte har det ("In transit").

**Importavgifter i EU.** På JRT:s flyglinjer tullklareras paketet vid flygplatsen där planet landar ("At customs"-raderna ovan). Sedan 1 november 2026 tar EU ut en hanteringsavgift på €2 per produkttyp för varor köpta online utanför EU; vem som begär den, liksom moms eller tull, framgår av [paket fast i tullen](guide:customs).

**Till USA** slutar JRT:s linjer med UPS: JRT lämnar över paketet på leveransföretagets lager (`已交仓`), och spårningen kopierar UPS:s skanningar fram till leverans.

**Till Mexiko** slutar JRT:s linje med J&T Express Mexico, vars skanningar på spanska spårningen kopierar (ovan).

**På FedEx-linjen till Irland**, vars produktnamn innehåller FedEx, lämnar JRT över paketet till FedEx, och dess post innehåller då FedEx nummer i stället för JRT:s. När numret matchar ett av FedEx format visar Peek "Delivery with FedEx" med numret (eller "Announced to FedEx, not received yet" medan FedEx bara fått förhandsbeskedet) och växlar över till FedEx egen spårning så snart FedEx skannat paketet, precis som för DHL (mer nedan). När FedEx levererar men Peek inte visar något FedEx-nummer, be säljaren om FedEx-numret och följ det hos [FedEx](carrier:fedex).

**På andra håll** vet Peek inte vem som levererar JRT:s paket. Fråga säljaren vilket företag som levererar din order och under vilket nummer: leveransförsök, utlämningsställen och liggetider följer det företagets regler. Ombedd att betala importavgifter? Se [paket fast i tullen](guide:customs).

## JRT-paket kommer inte fram eller spårningen har fastnat

**Bara de första raderna.** `货物电子信息已经收到`, `Shipment information received` eller en DHL- eller FedEx-etikettrad ensam betyder att säljaren har bokat paketet men att ingen har skannat det. Om inget nytt kommer efter några dagar, fråga säljaren om det verkligen har skickats.

**Väntar på ett flyg.** En flygrad anger vilken dag flyget är bokat till, och `航班延误，预计…号飞出 Flight delayed, estimated departure on …` anger en ny dag. Om den dagen passerar utan avgångsrad, meddela säljaren.

**Inget efter `已交服务商`, `Delivery to final service provider` eller `已交仓`.** JRT:s del är klar. Om spårningen inte kopierar DHL:s, UPS:s, FedEx:s eller J&T Express Mexicos skanningar och Peek inte visar DHL:s eller FedEx:s nummer, finns nästa steg hos leveransföretagets spårning: be säljaren om det numret. Mer i [varför spårning slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Inget hittades.** För ett nummer den inte känner igen visar JRT:s spårning ett resultat med numret som referens och alla andra kolumner tomma. Peek tolkar det svaret som inte hittat: det visar "Waiting for JRT", och två dagar senare "Check the tracking number". Jämför numret med säljarens meddelande, tecken för tecken.

**Adressen hittades inte.** Efter `not delivered-bad address`, kontrollera adressen på din order och meddela säljaren genast. Om `shipment will be returned to origin-bad address` följer är paketet på väg tillbaka: be säljaren om återbetalning eller ett nytt paket.

**Levererat, men inget har kommit.** Leveransskanningen kommer från det lokala leveransföretaget, inte JRT: fråga det företaget och meddela sedan säljaren. Mer i [levererat men inte mottaget](guide:delivered-not-received).

**Borttappat eller returnerat.** Säljaren bokade paketet hos JRT, så be säljaren eller marknadsplatsen om återbetalning eller ett nytt paket. Se [borttappade paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## JRT kontaktnummer och kundtjänst

Per den 29 oktober 2026 hittade Peek inga kontaktuppgifter för JRT: det känner inte till någon annan webbplats för företaget utöver spårningen och inget telefonnummer, ingen e-postadress och ingen adress för mottagare. Säljaren bokade paketet hos JRT och är den du ska kontakta om din order, eller marknadsplatsen om säljaren inte svarar.

## Spåra ett JRT-paket med Peek

[Peek](/) känner igen ett JRT-nummer på dess format — JRT, tio siffror och MM, som ingen annan transportör i dess katalog använder — samt en länk till JRT:s spårning (ovan). För en UP-referens med sexton siffror frågar Peek JRT:s spårning om den känner till den och väljer JRT om så är fallet. En annan referens saknar igenkännligt format: klistra in den ändå, eftersom Peek följer mer än 4 500 transportörer, tryck sedan på "Change" och välj JRT (att skriva 今日通 eller Jinritong hittar det också), eller använd "Change carrier" på ett paket du redan lagt till. När du spårar en referens visar Peek sedan JRT-numret under "JRT tracks this as", tills JRT lämnar över paketet och posten i stället innehåller DHL:s eller FedEx:s nummer. Peek tar dock bort bindestreck, så en referens med bindestreck hittas inte via Peek: be säljaren om JRT…MM-numret.

Peek visar status, varje rad med dess plats och mottagarlandet när JRT:s post anger det, och utgår från raderna snarare än postens sammanfattning. Tider läses i Pekingtid utom på raderna med en annan klocka (ovan) och visas i din enhets tidszon. Peek håller tillbaka en rad som skrivits mer än tolv timmar före tiden den anger, eller mer än sex timmar före i samma sekund som en sådan rad, samt varje rad daterad efter kontrolltillfället. Historiken inleds då med "Other sites may show more steps, but they’re only predictions." tills paketet har levererats eller returnerats, och "Show them" listar dessa rader gråtonade, var och en med "Predicted for" och sin dag. En sådan rad räknas aldrig som en skanning: den ändrar ingen status och skickar inget varsel. Peek utelämnar namn, adress, postnummer, vikt, avgifter, signatur och leveransbevis, och visar inget förväntat leveransdatum: JRT ger inget.

Till USA följer Peek paket via JRT:s spårning, med UPS-skanningarna den kopierar, såvida inte JRT:s post innehåller leveransföretagets eget nummer, som UPS 1Z…: då byter Peek till den transportören, precis som med övriga nummer nedan. Till Europa, så snart JRT:s post innehåller ett nummer Peek känner igen som DHL:s, frågar Peek DHL också och byter till DHL:s spårning när DHL visar en skanning som är minst lika ny som JRT:s senaste, samtidigt som JRT:s skanningar sparas i historiken; fram till dess stannar det på JRT:s spårning med DHL-skanningarna den kopierar. På FedEx-linjen till Irland gör Peek detsamma med FedEx så snart JRT:s post innehåller ett nummer med ett av FedEx format. Peek lämnar även över till [Swiss Post](carrier:swiss-post) när posten anger en Swiss Post-linje och nummer för ett paket till Schweiz eller Liechtenstein. Om ett annat nummer ersätter JRT:s i posten frågar Peek mottagarlandets post om det är ett internationellt försändelsenummer (två bokstäver, nio siffror, två bokstäver), annars den enda transportör vars format det säkert matchar, och växlar dit på samma sätt. Har du fått ett annat leveransnummer från säljaren, lägg till det som ett eget paket.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut; annars varje timme, vilket också gäller i alla lägen när JRT blir tyst (12 timmar vid de första raderna eller två dagar utan nytt). När paketet är "Out for delivery" kontrollerar Peek upp till varannan minut från 06:00 lokal tid på utkörningsdagen medan JRT eller övertagande transportör svarar själv (var 5:e minut när den transportörens slagning kräver en webbläsare, som DHL:s, FedEx:s och UPS:s kan göra). Via spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen under samma villkor. Efter överlämning till en transportör med egen takt följer Peek den, även under utkörning. På linjen till Europa sätter DHL:s kopierade `The shipment has been loaded onto the delivery vehicle` den statusen (efter överlämning gör den nya transportörens egen spårning det), på linjen till USA gör UPS:s kopierade `已装上递送车辆` och `准备今天递送` det, och på linjen till Mexiko gör J&T Express Mexicos `…está en camino a tu domicilio.` det. Det kan avisera dig om varje skanning, bara viktiga steg eller "Delivery only". "Important steps" (leverans, upphämtning, tull, missade försök och returer) varnar för JRT:s "At customs"-rader och `returned shipment has been received by processing center`, för DHL:s kopierade rader om utkörning, missat försök, utlämningsställe, leverans och retur, för UPS:s kopierade rader om utkörning och leverans samt för J&T Express Mexicos kopierade `…está en camino a tu domicilio.`, men inte för JRT:s flyg, `已交服务商` eller `已交仓`. Peek kan inte kontakta JRT eller säljaren åt dig.

## Frågor om JRT spårning

### Vad är JRT (今日通 / Jinritong) och hur ser ett JRT…MM-nummer ut?

JRT är 厦门今日通商贸有限公司 (Xiamen Jinritong), en speditör i Xiamen i Kina. Dess fraktsedlar har 15 tecken (`JRT`, tio siffror och `MM`; nio siffror betyder att en siffra saknas), och dess spårning körs på plattformen Hualei (华磊).

### Varför säger JRT "delivered" när mitt paket inte har kommit fram?

På grund av JRT:s engelska översättningar: `Cargo delivered to airport` betyder att JRT lämnade av paketet inför flyget, och `Delivered to service provider` eller `Delivery to final service provider` betyder överlämning till lokal transportör. Inget av dem betyder levererat till dig, och Peek behåller dem som "In transit".

### Vem levererar JRT-paket i Europa, USA och Mexiko?

Till Europa överlämnar de flesta av JRT:s linjer till DHL (med CTT Express på Spanien-linjen, InPost i Polen och FedEx på FedEx-linjen till Irland). Till USA lämnar JRT över till UPS, och till Mexiko till J&T Express Mexico. På andra håll frågar du säljaren vilket företag som levererar och om dess nummer.

### Tillkommer EU-tullavgifter på JRT-paket från Kina?

För onlinebeställningar skickade utanför EU gäller Europeiska kommissionens EU-hanteringsavgift på €2 per produkttyp från 1 november 2026 vid sidan av tillämplig tull eller moms; se [paket fast i tullen](guide:customs) för hur transportörer tar ut den.

### Hur kontaktar jag JRT om ett paket som fastnat eller försvunnit?

Kontakta säljaren eller marknadsplatsen där du beställde — säljaren bokade försändelsen hos JRT. Utöver dess okrypterade HTTP-spårning hittade Peek ingen webbplats, inget telefonnummer och ingen e-postadress för mottagare hos JRT.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – företagsnamn och initialer, Hualei-plattformen, spårningen på en ren adress över okrypterad HTTP, dess länkar och ingen publicerad länk, JRT…MM- och UP-nummerformat, bokstaven O efter JRT läst som JRT, sökning på nummer eller referens med bindestreck, radformuleringar och deras stadier, engelskan för rader på enbart kinesiska, rader på enbart kinesiska till Europa från landning till överlämning i Tyskland, DHL:s kopierade rader och Deutsche Post-ombudet, USA-linjen och UPS:s kopierade rader i lokal tid, FedEx-linjen och dess kopierade skanningar, DHL:s eller FedEx:s nummer i posten efter överlämning, överlämning till DHL och på FedEx-linjen till Irland till FedEx, överlämning till Swiss Post, Pekingtid och DHL:s lokala tid för kopierade rader utifrån angiven ort, svar för okänt nummer, vad Peek visar, håller tillbaka och utelämnar, DHL:s rader om fel adress, väglinjen genom Xinjiang och Kazakstan, försenat flyg, CTT Express notis, J&T Express Mexicos kopierade rader till Mexiko och Mexico City-tid, slutförd tullklarering vid destinationen samt DHL:s ankomst-, importpaketcenter- och leveransfordonsrader (9 november), DHL:s rader om missad leverans och ParcelShop med hjälplänkstext (10 november), raden om flyget paketet ska lastas på (13 november), gränsen mellan Kazakstan och Ryssland på väglinjen, överföringen till leverantören på flyglinjen till Spanien och UPS Access Point-noteringen (14 november)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – EU-hanteringsavgiften på €2 från 1 november 2026
:::
