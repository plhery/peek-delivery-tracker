---
title: JRT sporing: JRT…MM-numre, flyskanninger og DHL
description: Spor en JRT-pakke (今日通, Jinritong) fra Xiamen i Kina: JRT…MM-numre, kinesiske og engelske flyskanninger, overdragelse til DHL/UPS/FedEx/CTT og kontakt.
slug: jrt-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) er en grænseoverskridende speditør i Xiamen i Kina, hvis sporingsnumre består af `JRT`, ti cifre og `MM`. Indsæt dit `JRT…MM`-nummer i feltet ovenfor for at følge pakken fra Kina gennem flyafgang, importtold og overdragelse til sidste led: JRT's sporing kopierer DHL's skanninger til Europa, UPS' til USA og J&T Express Mexicos til Mexico, mens linjerne til Spanien og Polen slutter med CTT Express og InPost, og FedEx-linjen til Irland slutter med FedEx.

## JRT sporingsnummer: sådan ser det ud

JRT's egne fragtbreve består af JRT, ti cifre og MM, i alt 15 tegn; JRT er initialerne for 今日通. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `JRT0000000000MM` | JRT, ti cifre og MM: et JRT-fragtbrev. |
| `JRT000000000MM` | Kun ni cifre: ikke JRT's format. Tjek om der mangler et ciffer. |
| `JRTO0000000000MM` | Et bogstav O efter JRT: Peek læser det som `JRT0000000000MM`, den eneste form JRT's sporing kender. |
| `UP0000000000000000` | UP og seksten cifre: en afsenderreference, der kan finde en JRT-ordre. Intet tyder på, at kun JRT's afsendere bruger den. |
| `RR000000005CN` | To bogstaver, ni cifre og CN: et [China Post](carrier:china-post)-nummer, ikke JRT's. |

Mellemrum og små bogstaver betyder ikke noget i Peek. Kan du ikke finde nummeret? Se [sådan finder du dit sporingsnummer](guide:find-tracking-number). JRT's sporing finder også en ordre på sælgerens egen reference, skrevet nøjagtigt som sælgeren angav den, inklusive bindestreger.

**Et link med tal i stedet for et navn.** JRT's sporing kører på en ren serveradresse over ukrypteret HTTP, ikke på et webdomæne, og Peek kender ikke noget andet JRT-website. Et link til den har denne taladresse, hvor et sitenavn normalt står, og indeholder `trackIndex.htm`, `documentCode=` og et nummer eller en reference: du kan indsætte det i Peek, som det er. Peek linker ikke selv til sporingen: et ukrypteret HTTP-link ville sende dit nummer i klartekst.

## JRT sporingsstatusser forklaret

Mange af JRT's linjer er skrevet på kinesisk efterfulgt af JRT's eget engelsk, og Peek gengiver dem i deres helhed. I den rækkefølge en pakke får dem:

| JRT siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `货物电子信息已经收到` | "The electronic cargo information has been received": sælgeren har oprettet ordren. Skrevet af Hualei (华磊), platformen bag JRT's sporing, ikke en skanning. | "Label created" |
| `Shipment information received` | Forsendelsens data er nået frem til JRT; ingen har skannet pakken endnu. | "Label created" |
| `到达收货点` | Ankommet til JRT's modtagelsessted: den første skanning i JRT's hænder. | "Received by carrier" |
| `货物离开操作中心` | Pakken har forladt JRT's driftscenter. | "In transit" |
| `深圳集散中心 已收货` | JRT's knudepunkt i Shenzhen har modtaget pakken, efter den forlod driftscentret og før flyet. Peek viser det på engelsk: "Received at the Shenzhen distribution center". | "In transit" |
| `货物打包完成，已发往航司` | Pakket og på vej til flyselskabet før afgang. Peek viser det på engelsk: "Goods packed and sent to the airline". | "In transit" |
| `抵达航司已起飞` | Hos flyselskabet, og flyet har forladt den lufthavn linjen nævner. Peek viser "Arrived at the airline, flight departed". | "In transit" |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Afleveret i lufthavnen, venter på et fly. "Delivered" betyder til lufthavnen, ikke til dig. | "In transit" |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Frigivet til eksport i Kina, venter på flyet den dag, der står ved prikkerne. | "In transit" |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Flyet er lettet. | "In transit" |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Landet. Pallerne adskilles før tolden. | "In transit" |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | I ankomstlufthavnen, venter på afhentning og importtold. | "At customs" |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Sorteringen i lufthavnen går langsomt, så afhentningen er forsinket, og JRT har rykket for hurtigere behandling. En forsinkelse, ikke en bortkommet pakke. | Ingen ny status: den foregående bliver stående |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Importtoldbehandling er i gang. | "At customs" |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Gennem tolden og videre med lastbil. | "In transit" |
| `已交服务商 Delivered to service provider` | Overdraget til firmaet, der leverer sidste strækning. Ikke leveret til dig. | "In transit" |

Nogle linjer, som JRT kun skriver på kinesisk, viser Peek med det engelsk andre speditører bruger: `货物电子信息已经收到` som "The electronic cargo information has been received", `到达收货点` som "Arrived at the receiving point", `货物离开操作中心` som "Goods leave the operation center" og `快件操作完成` som "Shipment departed from facility". Lufthavnslinjen, der booker et fly, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, nævner flyets dag i begge halvdele; Peek viser den som "Goods delivered to airport", da flyet endnu ikke er lettet. Tre ekstra linjer på ren kinesisk kommer før flyet, alle "In transit": `分拣包裹已出库` som "Sorted parcel has left the warehouse" (efter driftscentret), `货物到达口岸，预计…号航班起飞` som "Arrived at the port, booked on a flight" (ved afgangshavnen, med flydato inklusive år ved prikkerne) og `预计…号航班飞` som "Booked on a flight" (måned.dag ved prikkerne).

På linjen til Europa kommer også tre senere linjer kun på kinesisk, som Peek viser på engelsk, alle "In transit": `航班已抵达` som "Flight has arrived" (landingen i den nævnte europæiske lufthavn), `清关完成，中转德国中` som "Customs cleared, in transit to Germany" (toldbehandlet i ankomstlufthavnen, på vej til overdragelse i Tyskland) og `抵达德国，已交服务商` som "Arrived in Germany, handed to the delivering carrier" (overdraget til leveringsfirmaet, såsom DHL; ikke en levering til dig).

**Ad landevej gennem Kasakhstan.** På JRT's vejlinje til Europa forlader pakken Kina over land i stedet for med fly, med fem linjer på ren kinesisk som Peek viser på engelsk, alle "In transit": `已装柜发车，待抵达新疆` som "Loaded into a container and on its way to Xinjiang" (efter knudepunktet i Shenzhen), `已抵达新疆，换装/报关，待出境` som "Arrived in Xinjiang for transloading and export declaration, waiting to leave China", `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` som "Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one" (ventetid ved grænsen, ikke en bortkommet pakke), `已出境，哈萨克斯坦阿拉木图` som "Left China, Almaty, Kazakhstan" (over grænsen, i Almaty) og `哈俄边境，待办理手续进入俄罗斯` som "At the Kazakhstan–Russia border, awaiting the formalities to enter Russia" (grænsen til et transitland, ikke dit lands told).

**Linjer på rent engelsk.** Andre JRT-linjer kommer kun på engelsk, alle "In transit" i Peek medmindre andet er angivet:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: på vej til flyet. `Domestic customs clearance completed` er Kinas eksporttold, ikke dit lands told.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: booker et fly.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` eller `Estimated arrival date is …`, med datoer ved prikkerne: flyet er booket.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: i luften.
- `Sorry, the second flight has been delayed and is expected to … land`: tilslutningsflyet er forsinket, efter det første er lettet; den nye landingsdag står ved prikkerne.
- `During transportation to …`, med destinationslandet ved prikkerne: på vej mod det land.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (flyselskabets ankomstmeddelelse), `Dismantling and picking up goods in progress`: landet, før told.
- `Customs clearance of the cargo is in progress` og `Arrived at customs clearance warehouse` (på toldlageret i destinationslandet): "At customs". Derefter `Customs clearance completed` eller `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` og `The goods have been handed over to the carrier`: på vej til eller overdraget til leveringsfirmaet. Ikke leveret til dig.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (på JRT's lager i destinationslandet) og `It has been handed over to the service provider.` (til leveringsfirmaet, fx FedEx): efter told, ikke en første skanning.
- `It has been transferred to the provider`: på flylinjen til Spanien, efter transporten fra Nederlandene, overdraget til leveringsfirmaet. Hverken en levering til dig eller en første skanning.
- `returned shipment has been received by processing center`: den returnerede pakke er tilbage på JRT's center ("Returned to sender").

I `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` og `Sorry, the second flight has been delayed and is expected to … land` står datoer som måned.dag: 11.12 er 12. november.

**Linjer med skråstreg.** På visse pakker samler JRT kinesisk og engelsk med en skråstreg, alle "In transit" i Peek: `预计…航班/Flight scheduled for …` (flyet er booket, dagen står i begge halvdele ved prikkerne), `航班已启运/Package in transit to destination country` (i luften), `航班已落地，拆板中/Package arrived at destination country` (landet, før told) og `货物已清关完成/Import customs clearance complete` (gennem importtolden, før leveringsfirmaets første skanning). Før dem er `国内清关完成` Kinas eksporttold, ikke dit lands told ("In transit"). `预计配载航班…月…日,Expected flight on …`, med komma i stedet for skråstreg, nævner det fly pakken skal lastes på, med dagen i begge halvdele ved prikkerne (`11月11日` og `November 11th` for 11. november): flyet skal stadig afgå ("In transit"), og Peek bruger ikke dagen som leveringsdato. `航班已起飞,The flight has taken off from the origin`, også med komma: flyet er lettet ("In transit").

**DHL's og FedEx' linjer.** Til Europa fortsætter sporingen med DHL's skanninger, mest med små bogstaver: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL har etikettens data: "Label created"), `shipment in transit to dhl` (på vej til DHL før flyet: "In transit"), `A preferred location was designated as a reception option for this shipment.` (stedet du har valgt til levering, registreret mens pakken stadig er på vej til DHL: ændrer ikke status), `The shipment has been posted by the sender at the retail outlet` (JRT har indleveret pakken hos en Deutsche Post-butik), `pick-up was successful.` (DHL har hentet pakken efter JRT's indlevering, ikke din afhentning), `the shipment has been processed in the parcel center of origin` og `loaded to movement / tour vehicle` ("In transit"). Senere DHL-linjer kopieres også: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` og `The shipment is being prepared for delivery in the delivery depot` (depotet forbereder ruten, som endnu ikke er kørt ud), alle "In transit"; `The shipment has been loaded onto the delivery vehicle` (ude på DHL's leveringsrute: "Out for delivery"); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` eller `The recipient was not present. Please find more information here.` (leveringen mislykkedes, og ved første og sidste formulering var ingen hjemme; "Please find more information here" er teksten til DHL's hjælpelink) og `not delivered-bad address` (chaufføren kunne ikke finde adressen), alle "Delivery attempted"; `held for consignee collection` (afleveret på udleveringssted) og `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (klar til afhentning i en ParcelShop eller butik), begge "Ready for pickup"; `shipment will be returned to origin-not ordered` (afvist som ikke bestilt) og `shipment will be returned to origin-bad address` (på vej retur da adressen ikke kunne findes), begge "Returned to sender"; og `the shipment has been successfully delivered` ("Delivered", eller "Returned to sender" når den følger en returlinje, fordi pakken da er nået tilbage til afsenderen). Nogle pakker begynder i stedet med `Shipment information sent to FedEx`: etikettens data er sendt til FedEx, som leverer sidste led ("Label created"). Sporingen kopierer derefter FedEx' skanninger på engelsk, såsom `Arrived at FedEx hub`, `Departed FedEx hub` og `On the way`, alle "In transit". FedEx' `Delivery option requested, hold request received - check back later for shipment status` betyder, at modtageren har bedt FedEx opbevare pakken, og at FedEx har modtaget anmodningen; pakken er stadig "In transit".

**JRT's og UPS' linjer til USA.** På linjen til USA skriver JRT kun på kinesisk, og Peek viser linjerne på engelsk, alle "In transit": `…号航班`, med flyets måned og dag ved prikkerne (`10/22号航班` er 22. oktober), som "Booked on a flight"; `航班已飞` som "Flight has flown"; `航班抵达` som "Flight has arrived"; `提货中` som "Picking up the goods" (i lufthavnen efter landing og før told); `清关完成，已提货，待交仓` som "Customs clearance completed, goods picked up, awaiting hand-over to the warehouse"; og `已交仓` som "Handed over to the warehouse", leveringsfirmaets lager, før UPS' første anlægsskanning. Sporingen kopierer dernæst UPS' skanninger på kinesisk, som Peek viser med UPS' eget engelsk: `发件人已创建标签，但是 UPS 尚未收到包裹。` ("Shipper created a label, UPS has not received the package yet.": "Label created"); `等待递送至 UPS Access Point? 地点。` ("Awaiting delivery to a UPS Access Point location.", UPS' bemærkning om at pakken skal til et UPS Access Point, som kan komme før JRT's første skanning; sporingen skriver UPS' registrerede mærke som et spørgsmålstegn), der ikke ændrer status; `抵达设施` ("Arrived at Facility"), `离开设施` ("Departed from Facility"), `UPS 设施处理` ("Processing at UPS Facility") og `已提取` ("Picked Up", mellem UPS' anlægsskanninger, ikke en afhentning af dig), alle "In transit"; `已装上递送车辆` ("Loaded on Delivery Vehicle") og `准备今天递送` ("Out For Delivery Today"), "Out for delivery"; og `已递送` ("Delivered").

**J&T Express Mexicos linjer til Mexico.** På JRT's linje til Mexico kopierer sporingen efter tolden J&T Express Mexicos linjer på spansk, med byen og J&T-stedet i 【】-parenteser (her vist som 【…】), alle "In transit" i Peek frem til udbringningen: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (J&T's bud, navngivet ved prikkerne, har hentet den fortoldede pakke: et trin undervejs, hverken første skanning af din pakke eller en afhentning af dig; JRT's sporing kan vise ¡ som ?, og J&T's telefonnummer kan følge efter), derefter `【…】Tu envío ha llegado a【…】` (nået frem til et J&T-sted) og `【…】Tu envío ha salido de【…】con destino a【…】` (forladt et J&T-sted mod næste). Når pakken er nået frem til det J&T-sted, der leverer den, betyder `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` at J&T's bud, navngivet ved prikkerne, er på vej til din adresse: "Out for delivery" (mere tekst kan følge efter sætningen).

På linjen til Europa er JRT's egne linjer i Beijing-tid: 17:00 der er 09:00 i London og 10:00 i Berlin om vinteren. DHL's kopierede linjer er i stedet i DHL's lokale tid: dem der begynder med `The shipment …`, `The international shipment …`, `the instruction data …` eller `A preferred location …`, køretøjs- og turlinjerne, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` og `shipment will be returned to origin …`. Peek læser en sådan linje, der nævner en by i Tyskland eller destinationslandet, i den bys tid. Uden bynavn (en landekode ved siden af linjen er ikke et bynavn) læser det etiketdata og linjerne om afsendelsespakkecenter, eksportpakkecenter og transport til destinationslandet i tysk tid, og resten i destinationslandets tid (tysk tid hvis JRT's data ingen destination opgiver). Peek læser UPS' kopierede skanninger og enhver linje placeret i USA i stedets lokale tid (UPS' Access Point-notat kun når det nævner et sted i USA). J&T Express Mexicos kopierede linjer følger J&T's ur i Mexico City, 14 timer bag Beijing, og Peek læser dem sådan, mens JRT's egne linjer på ruten forbliver i Beijing-tid.

## Hvem leverer JRT-pakker

**Til Europa** slutter JRT's linjer med DHL — undtagen FedEx-linjen til Irland (nedenfor), linjen til Spanien som ender hos CTT Express og linjen til Polen som ender hos InPost. På DHL-linjerne indleverer JRT pakken i en Deutsche Post-butik, og sporingen kopierer DHL's skanninger. Når JRT har indleveret pakken, indeholder posten DHL's nummer i stedet for JRT's, men stadig ikke linjens navn. Når Peek kan se, at nummeret er DHL's, viser det "Delivery with DHL" med nummeret (eller "Announced to DHL, not received yet" mens DHL kun har forhåndsmeldingen uden egen skanning), og skifter til DHL's egen sporing, når DHL har skannet pakken (mere nedenfor). Hvis ikke, bed sælgeren om DHL's nummer: DHL's sporing følger pakken til levering (se [DHL Paket](carrier:dhl) for numre og statusser). På linjen til Spanien betyder `En tránsito internacional. Pendiente de recepción en CTT Express`, at CTT Express har fået besked om, at pakken er på vej, men endnu ikke har modtaget den ("In transit").

**Importafgifter i EU.** På JRT's flylinjer toldklareres pakken i den lufthavn, hvor flyet lander ("At customs"-linjerne ovenfor). Siden 1. november 2026 opkræver EU et håndteringsgebyr på €2 pr. varetype på varer købt online uden for EU; hvem der opkræver det samt moms eller told, kan ses under [pakker tilbageholdt i tolden](guide:customs).

**Til USA** slutter JRT's linjer hos UPS: JRT afleverer pakken på leveringsfirmaets lager (`已交仓`), og sporingen kopierer UPS' skanninger helt frem til levering.

**Til Mexico** slutter JRT's linje hos J&T Express Mexico, hvis spanske skanninger sporingen kopierer (ovenfor).

**På FedEx-linjen til Irland**, hvis produktnavn indeholder FedEx, overdrager JRT pakken til FedEx, og posten indeholder derefter FedEx' nummer i stedet for JRT's. Når nummeret passer til et af FedEx' formater, viser Peek "Delivery with FedEx" med nummeret (eller "Announced to FedEx, not received yet" mens FedEx kun har forhåndsmeldingen) og skifter til FedEx' egen sporing, så snart FedEx har skannet pakken, ligesom med DHL (mere nedenfor). Når FedEx leverer uden at Peek viser et FedEx-nummer, spørg sælgeren om FedEx-nummeret og følg det på [FedEx](carrier:fedex).

**Andre steder** ved Peek ikke, hvem der leverer JRT's pakker. Spørg sælgeren, hvilket firma der leverer din ordre og under hvilket nummer: leveringsforsøg, udleveringssteder og opbevaringstider følger det firmas regler. Bedt om at betale importafgifter? Se [pakker tilbageholdt i tolden](guide:customs).

## JRT-pakke kommer ikke frem eller sporingen står stille

**Kun de første linjer.** `货物电子信息已经收到`, `Shipment information received` eller en DHL- eller FedEx-etiketlinje alene betyder, at sælgeren har booket pakken, men ingen har skannet den. Hvis intet nyt følger efter nogle dage, spørg sælgeren, om den virkelig er sendt.

**Venter på et fly.** En flylinje viser dagen flyet er booket til, og `航班延误，预计…号飞出 Flight delayed, estimated departure on …` giver en ny dag. Hvis den dag går uden en afgangslinje, giv sælgeren besked.

**Intet efter `已交服务商`, `Delivery to final service provider` eller `已交仓`.** JRT's del er færdig. Medmindre sporingen kopierer DHL's, UPS', FedEx' eller J&T Express Mexicos skanninger, eller Peek viser DHL's eller FedEx' nummer, står næste trin hos leveringsfirmaets egen sporing: spørg sælgeren om det nummer. Mere i [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**Intet fundet.** For et nummer den ikke kender, viser JRT's sporing ét resultat med nummeret som reference og alle andre kolonner tomme. Peek tolker det svar som ikke fundet: det viser "Waiting for JRT", og to dage senere "Check the tracking number". Sammenlign nummeret med sælgerens besked, tegn for tegn.

**Adresse ikke fundet.** Efter `not delivered-bad address` bør du tjekke adressen på din ordre og give sælgeren besked straks. Hvis `shipment will be returned to origin-bad address` følger, er pakken på vej retur: bed sælgeren om refusion eller en ny pakke.

**Leveret, men intet er kommet.** Leveringsskanningen er leveringsfirmaets, ikke JRT's: spørg det firma, og giv derefter sælgeren besked. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Sælgeren bookede pakken hos JRT, så bed sælgeren eller markedspladsen om refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## JRT kontaktnummer og kundeservice

Per 29. oktober 2026 fandt Peek ingen kontaktoplysninger for JRT: det kender intet website for virksomheden ud over sporingen og intet telefonnummer, ingen e-mail eller adresse til modtagere. Sælgeren bookede pakken hos JRT og er den, du skal spørge om din ordre — og markedspladsen, hvis sælgeren ikke svarer.

## Spor en JRT-pakke med Peek

[Peek](/) genkender et JRT-nummer på dets format — JRT, ti cifre og MM, som ingen anden transportør i dets katalog bruger — samt et link til JRT's sporing (ovenfor). Ved en UP-reference med seksten cifre spørger Peek JRT's sporing, om den kender den, og vælger JRT når den gør. Enhver anden reference mangler genkendeligt format: indsæt den alligevel, da Peek følger over 4.500 transportører, tryk derefter "Change" og vælg JRT (at skrive 今日通 eller Jinritong finder det også), eller brug "Change carrier" på en pakke, du allerede har tilføjet. Når du sporer en reference, viser Peek derefter JRT-nummeret under "JRT tracks this as", indtil JRT overdrager pakken og posten i stedet indeholder DHL's eller FedEx' nummer. Peek fjerner dog bindestreger, så en reference med bindestreger findes ikke via Peek: spørg sælgeren om JRT…MM-nummeret.

Peek viser status, hver linje med sted og destinationslandet, når JRT's post opgiver det, og retter sig efter linjerne snarere end postens sammendrag. Tidspunkter læses i Beijing-tid undtagen på linjer med andet ur (ovenfor) og vises i din enheds tidszone. Peek holder en linje tilbage, hvis den er skrevet mere end tolv timer før det tidspunkt den bærer, eller mere end seks timer før i samme sekund som en sådan linje, samt enhver linje dateret efter tjekket. Historikken begynder da med "Other sites may show more steps, but they’re only predictions." indtil pakken er leveret eller returneret, og "Show them" viser disse linjer gråtonede, hver med "Predicted for" og dens dag. En sådan linje tæller aldrig som en skanning: den ændrer ingen status og sender ingen notifikation. Peek udelader navne, adresse, postnumre, vægt, gebyrer, underskrift og leveringsbevis og viser ingen forventet leveringsdato: JRT opgiver ingen.

Til USA følger Peek pakker på JRT's sporing med de UPS-skanninger den kopierer, medmindre JRT's post indeholder leveringsfirmaets eget nummer såsom UPS' 1Z…: så skifter Peek til den transportør ligesom med de øvrige numre nedenfor. Til Europa, så snart JRT's post indeholder et nummer Peek kan se er DHL's, spørger Peek også DHL og skifter til DHL's sporing, når DHL viser en skanning, der er mindst lige så ny som JRT's seneste, mens JRT's skanninger gemmes i historikken; indtil da bliver det på JRT's sporing med de kopierede DHL-skanninger. På FedEx-linjen til Irland gør Peek det samme med FedEx, så snart JRT's post har et nummer i et af FedEx' formater. Peek overdrager også til [Swiss Post](carrier:swiss-post), når posten nævner en Swiss Post-linje og nummer for en pakke til Schweiz eller Liechtenstein. Ved et andet nummer i posten i stedet for JRT's spørger Peek destinationslandets post, hvis det er et internationalt forsendelsesnummer (to bogstaver, ni cifre, to bogstaver), ellers den ene transportør hvis format det sikkert passer til, og skifter dertil på samme måde. Har sælgeren givet et andet leveringsnummer, tilføj det som en selvstændig pakke.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer på, tjekker Peek op til hvert 10. minut; ellers hver time, ligesom i alle tilfælde når JRT bliver stille (12 timer ved de første linjer eller to dage uden nyt). Når pakken er "Out for delivery", tjekker Peek op til hvert 2. minut fra 06:00 lokal tid på udbringningsdagen, mens JRT eller den transportør pakken blev overdraget til svarer selv (hvert 5. minut når den transportørs opslag kræver browser, som DHL's, FedEx' og UPS' kan gøre). Via sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Efter overdragelse til en transportør med eget tempo følger Peek det, også når pakken er ude til levering. På linjen til Europa sætter DHL's kopierede `The shipment has been loaded onto the delivery vehicle` den status (efter overdragelse gør den nye transportørs egen sporing det), på linjen til USA gør UPS' kopierede `已装上递送车辆` og `准备今天递送` det, og på linjen til Mexico gør J&T Express Mexicos `…está en camino a tu domicilio.` det. Det kan give besked om hver skanning, kun vigtige trin eller "Delivery only". "Important steps" (levering, afhentning, told, mislykkede forsøg og returer) advarer om JRT's "At customs"-linjer og `returned shipment has been received by processing center`, om DHL's kopierede linjer for udbringning, mislykket forsøg, udleveringssted, levering og retur, om UPS' kopierede udbringnings- og leveringslinjer samt om J&T Express Mexicos kopierede `…está en camino a tu domicilio.`, men ikke om JRT's fly, `已交服务商` eller `已交仓`. Peek kan ikke kontakte JRT eller sælgeren for dig.

## Spørgsmål om JRT sporing

### Hvad er JRT (今日通 / Jinritong), og hvordan ser et JRT…MM-nummer ud?

JRT er 厦门今日通商贸有限公司 (Xiamen Jinritong), en speditør i Xiamen i Kina. Dets fragtbreve er på 15 tegn (`JRT`, ti cifre og `MM`; ni cifre betyder et manglende ciffer), og sporingen kører på Hualei-platformen (华磊).

### Hvorfor siger JRT "delivered", når min pakke ikke er nået frem?

På grund af JRT's engelske oversættelser: `Cargo delivered to airport` betyder, at JRT afleverede pakken til flyet, og `Delivered to service provider` eller `Delivery to final service provider` betyder overdragelse til den lokale transportør. Ingen af delene betyder leveret til dig, og Peek beholder dem som "In transit".

### Hvem leverer JRT-pakker i Europa, USA og Mexico?

Til Europa overdrager de fleste JRT-linjer til DHL (med CTT Express på Spanien-linjen, InPost i Polen og FedEx på FedEx-linjen til Irland). Til USA overdrager JRT til UPS og til Mexico til J&T Express Mexico. Andre steder må du spørge sælgeren, hvilket firma der leverer og om nummeret.

### Skal der betales EU-toldgebyrer for JRT-pakker fra Kina?

For onlineordrer sendt fra lande uden for EU gælder Europa-Kommissionens EU-håndteringsgebyr på €2 pr. produkttype fra 1. november 2026 sammen med eventuel told eller moms; se [pakker tilbageholdt i tolden](guide:customs) for, hvordan transportører opkræver det.

### Hvordan kontakter jeg JRT om en pakke, der sidder fast eller er væk?

Kontakt sælgeren eller markedspladsen, hvor du bestilte — det var sælgeren, der bookede forsendelsen hos JRT. Ud over den ukrypterede HTTP-sporing fandt Peek intet website, telefonnummer eller modtager-e-mail for JRT.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – firmanavn og initialer, Hualei-platformen, sporingen på ren adresse over ukrypteret HTTP, dens links og intet offentliggjort link, JRT…MM- og UP-nummerformater, bogstavet O efter JRT læst som JRT, søgning efter nummer eller reference med bindestreger, linjeformuleringer og stadier, engelske tekster til rent kinesiske linjer, kinesiske linjer til Europa fra landing til overdragelse i Tyskland, DHL's kopierede linjer og Deutsche Post-butikken, USA-linjen og UPS' kopierede linjer i lokal tid, FedEx-linjen og dens kopierede skanninger, DHL's eller FedEx' nummer i posten efter overdragelse, overdragelse til DHL og på FedEx-linjen til Irland til FedEx, overdragelse til Swiss Post, Beijing-tid og DHL's lokale tid for kopierede linjer ud fra bynavnet, svar for ukendt nummer, hvad Peek viser, holder tilbage og udelader, DHL's linjer om forkert adresse, vejlinjen gennem Xinjiang og Kasakhstan, forsinket fly, CTT Express' meddelelse, J&T Express Mexicos kopierede linjer til Mexico og Mexico City-tid, afsluttet fortoldning på destinationen samt DHL's ankomst-, importpakkecenter- og udbringningskøretøjslinjer (9. november), DHL's linjer om mislykket levering og ParcelShop med hjælpelinktekst (10. november), linjen om det fly pakken skal lastes på (13. november), grænsen mellem Kasakhstan og Rusland på vejlinjen, overførslen til leverandøren på flylinjen til Spanien og UPS' Access Point-notat (14. november)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – EU-håndteringsgebyret på €2 fra 1. november 2026
:::
