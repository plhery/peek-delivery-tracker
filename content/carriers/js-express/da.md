---
title: JS Express-sporing: JSE…YQ-numre, skanninger og levering
description: Spor en JS Express (急速国际) pakke fra Kina: hvordan et JSE…YQ-nummer ser ud, hvad skanningerne betyder og hvem der leverer i USA, Canada og Europa.
slug: js-express-sporing
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, også JS EXP) er et kinesisk logistikselskab for grænseoverskridende netbutikker, drevet af `急创速供应链管理（苏州）有限公司` i Suzhou. Hvis en butik har sendt din ordre med JS Express, begynder nummeret med `JSE` og slutter med `YQ`: indsæt det i feltet ovenfor. JS Express bringer pakken ud af Kina, og en kurer i dit land leverer den: historikken viser USPS, GOFO eller SpeedX i USA, Straightship i Canada, Yodel i Storbritannien, DHL, iMile eller J&T Express i Tyskland, Colissimo i Frankrig og CTT Express i Spanien, samt FedEx på visse ruter.

## JS Express-sporingsnummer: hvordan det ser ud

JS Express' fragtbreve består af `JSE`, to bogstaver, ti cifre og `YQ`, i alt 17 tegn. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `JSEAA0000000000YQ` | `JSE`, to bogstaver, ti cifre og `YQ`: et JS Express-fragtbrev. |
| `JSEAA000000000YQ` | Kun ni cifre: ikke JS Express' format. Tjek om der mangler et ciffer. |
| `JXCAA0000000000YQ` | Slutter også på `YQ`, men begynder med `JXC`: et [Juxi Express](carrier:juxi-express)-nummer. |

Andre kinesiske speditører bruger samme format med deres egne bogstaver forrest: `FEI` for 17FEIA, `WNB` for WanbExpress, `SFC` for SFC, `CJP` for CJ Packet. `JSE` kendetegner JS Express. Mellemrum og små bogstaver betyder ikke noget i Peek. Peek læser et nul tastet som det andet af de to bogstaver som et `O`, og et `O` blandt de ti cifre som et nul. JS Express' sporing kræver hele nummeret: en del af det finder intet.

**Hvor du finder det.** Butikken giver dig nummeret i sin forsendelsesmail eller på din ordreside. JS Express oplyser, at det arbejder tæt sammen med Amazon, Walmart, Shopify, eBay, AliExpress, Wish og Shopee. Kan du ikke finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) (på engelsk).

**Intet link at dele.** JS Express' sporingssider tager nummeret i en formular, så intet link åbner en bestemt pakke: kopiér nummeret. Den engelske side, "Express Query", svarer med det samme; den kinesiske beder først om en billedkode (`验证码`).

## Forklaring af JS Express-sporingsstatusser

JS Express' side viser hver skanning med tidspunkt, sted i klammer `【】` og tekst, nyeste øverst med "Latest" øverst. Teksterne er mest på engelsk. I den rækkefølge en pakke får dem:

| JS Express siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Butikken har sendt ordreoplysningerne til JS Express. JS Express har ikke pakken endnu. | "Label created" |
| `PRE-ADVICE` | En partner har pakkens oplysninger, før JS Express' lager har pakken. | Det trin pakken allerede havde |
| `Item has been collected` | JS Express' lager i Kina har pakken: dens første rigtige skanning. | "Received by carrier" |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sorteret hos JS Express i Kina. | "In transit" |
| `Domestic allocation has begun`, `Under domestic allocation` | Stadig på JS Express' lager i Kina, efter sortering og før afgang. | "In transit" |
| `Waybill Generated for` | Kureren i dit land har oprettet sit fragtbrev, mens JS Express' lager i Kina stadig har pakken. | "Label created", eller det trin pakken allerede havde, som regel "In transit" |
| `Arrive at transit center` | På JS Express' transitcenter i Kina, mellem sortering og afgang. | "In transit" |
| `Item departed from origin.`, `Arrive at international airport to abroad` | På vej ud og derefter i lufthavnen i Kina. | "In transit" |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | På visse linjer mellem de to foregående: et eksportcenter i Kina sorterer og pakker pakken, hvorefter den når udrejsehavnen i Kina. | "In transit" |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Et anlæg i Kina vejer og måler pakken og sender den derefter videre til den rute, der flyver den. | "In transit" |
| `Start on-site transportation and shipment` | I lufthavnen i Kina efter ankomst dertil: håndteringen på stedet er startet, før Kinas eksporttold frigiver pakken. | "In transit" |
| `Released From Export Customs` | Kinas eksporttold er gennemført. Ikke dit lands told. | "In transit" |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Flyet er lettet, nogle gange med mellemlanding og tilslutningsfly. | "In transit" |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Landet i dit land. NOA er lufthavnens ground handler, der melder ankomst. | "In transit" |
| `The customs clearance agent is queuing up to pick up the goods` | Toldagenten i dit land venter ved lufthavnens fragtterminal på at hente forsendelsen: hverken agenten eller tolden har den endnu. | "In transit" |
| `The customs clearance agent has picked up the goods` | Agenten har hentet forsendelsen fra fragtterminalen til importfortoldning. | "At customs" |
| `The goods have been picked up abroad` | Agenten i dit land har taget forsendelsen fra lufthavnen. Ikke en ny afhentning hos sælgeren. | "In transit" |
| `Customs clearance agent received the shipment in destnation country.` | Toldagenten i dit land har modtaget forsendelsen til importfortoldning efter flyvningen. "destnation" er JS Express' egen stavemåde. | "At customs" |
| `Inbound to customs temporary warehouse` | På midlertidigt toldlager, venter på importfortoldning. | "At customs" |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Dit lands told har frigivet den. | "In transit" |
| `Depart from the destination distribution center.` | Et distributionscenter i dit land sender pakken videre efter told. | "In transit" |
| `In transit, it's progressing through post network` | Postvæsenet i dit land transporterer pakken gennem sit netværk før selve omdelingen. | "In transit" |
| `collection by overseas warehouse` | JS Express' lager i dit land har overtaget pakken efter told. | "In transit" |
| `Load cargo overseas`, `Vehicles depart from` | Det lager læsser pakken til kureren, og derefter kører lastbilen fra det sted, der vises ved skanningen. | "In transit" |
| `Delivery to local courier`, `Last Mile Delivery` | Overdraget til den kurer, der leverer i dit land, før dennes første skanning. Ikke leveret til dig endnu. | "In transit" |
| `Delivery in progress` | På visse ruter: transportøren i dit land har pakken efter ankomst til sin station og før omdelingen. Trods ordene ikke ude til levering endnu. | "In transit" |
| `到达待取` | JS Express' egen status på kinesisk: ankommet, afventer afhentning. Stedet angiver kun landet. | "Ready for pickup" |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | JS Express' egen meddelelse efter en mislykket levering: adressen er uklar eller forkert. Den beder dig kontakte det lokale kontor, hvis telefonnummer JS Express' side oplyser; Peek udelader telefonnumre. | "Needs attention" |

**Kurerens skanninger.** Efter `Delivery to local courier` fortsætter historikken med kurerens egne ord. I USA USPS: `Accepted at USPS Origin Facility` eller `Accepted at USPS Facility` (første skanning, ikke en ny forsendelse), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX' skanninger kommer uden navn: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` og `Processing at Designated Facility`, alle "In transit". En anden amerikansk partners skanninger er også unavngivne: `Arrived at Origin Hub` (første hub ved den lufthavn, pakken fløj til), `Departed Destination Hub` og `Arrived At Warehouse` (sidste-mil-lager før omdelingen), alle "In transit". I Canada Straightship: `Package is received at a Straightship station`, derefter `Package will be delivered before 9:00pm`, chaufførens tur den dag ("Out for delivery": levering eller forsøg følger), og `Delivered` med byen i klammer. I Tyskland DHL på engelsk og nogle gange med punktum til sidst: `The instruction data for this shipment have been provided by the sender to DHL electronically`, dens registrering af pakkedata ("Label created", eller "In transit" hvis en skanning kom før den), derefter `The shipment is in transit to DHL` ("In transit"); en mindre pakke kan også få `Die Sendung wurde im Briefzentrum bearbeitet.` på tysk fra et DHL-brevcenter ("In transit"). En iMile-chauffør kan afslutte en tur med `Route not completed` ("Delivery attempted"). J&T Express Germanys kommer på tysk med stederne i klammerne `【】`: `【】【】Ihr Sendung wurde abgeholt.` er første skanning, når det overtager pakken efter fly og told; derefter følger `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (forlod ét sted mod det næste) og `【】Die Sendung ist bei【】 angekommen.` (på en hub eller det leverende depot før turen), alle "In transit". Hvor FedEx leverer, er `Shipment information sent to FedEx` dets label, skrevet før JS Express' lager har pakken ("Label created"); `Arrived at FedEx location`, `Left FedEx origin facility` og `On the way` følger ("In transit"). I Ungarn følger kurerens `Arrived to HU HUB`, `Linehaul Transit` (turen fra hub til sorteringscenter) og `Shipment arrived to sorting centre / Shipment in the sorting centre`, alle "In transit". I Spanien betyder CTT Express' `Enviado` på spansk, at pakken er sendt videre efter indlevering og før omdelingen ("In transit").

**En kurer uden navn.** På visse linjer videresender JS Express en leverende kurers skanninger med store bogstaver uden at nævne kureren eller landet. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` og `SHIPMENT PROCESSED` er kurerens hub, der modtager pakken, og `DEPARTED FROM DEPOT`, at den forlader den mod leveringsdepotet — alle "In transit". `RECEIVED AT LOCAL DEPOT` er dette depot før hver tur og igen efter et mislykket forsøg: kurerens eget depot, ikke et udleveringssted, så Peek beholder status fra linjen før. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` og `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` er mislykkede leveringer ("Delivery attempted"). Ved den tredje beder kureren dig bestille levering; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` betyder derefter, at pakken er på vej til den levering, du aftalte ("In transit"). `DELIVERY EXCEPTION` er et problem på kurerens hub før omdelingen, og `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION` efter `ARRIVE AT THE WAREHOUSE` ("In transit") betyder, at kureren tilbageholder pakken, indtil oplysningerne er bekræftet: Peek viser begge som "Needs attention". Hvis Peek ikke viser noget kurernummer, så spørg sælgeren, hvem der leverer, og hvad kureren mangler.

**Linjer der ikke er skanninger.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS' `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` og, på en europæisk hub, `Shipment Data Uploaded` efterfulgt af `Processed` er en partners registrering af pakkedata, nogle gange dage før den har pakken. `Consignee Contacted`, skrevet i det øjeblik kureren registrerer et mislykket leveringsforsøg, er dens opkald eller besked til dig: det ændrer heller ikke status.

**Tider ude af rækkefølge.** Tidspunkterne har ingen tidszone og blander ure: Beijing-tid i Kina, lokal tid i lufthavne og hos de fleste kurerer, samt UTC for Straightship, timer foran canadisk tid. Gå efter rækkefølgen af rækkerne, ikke klokkeslættene. I Peek viser J&T Express Germanys tyske rækker de tider, som J&T Express Germanys egen sporing opgiver.

## Hvem leverer JS Express-pakker

**USA.** JS Express' historik viser [USPS](carrier:usps) som leverandør med USPS-skanninger helt til levering, eller [GOFO](carrier:gofo) med GOFO-skanninger fra sorteringscentret til omdelingen, eller [SpeedX](carrier:speedx), hvis skanninger ikke nævner navnet. Når USPS har pakken, tager USPS imod en Missing Mail-eftersøgning fra afsender eller modtager fra 7 dage efter afsendelse.

**Canada.** [Straightship](carrier:straightship), en canadisk kurer, leverer visse JS Express-pakker; dets skanninger ses i JS Express' historik.

**Tyskland, Frankrig og Spanien.** JS Express' europalinje dækker lande som Storbritannien, Frankrig, Tyskland, Italien, Spanien, Schweiz og Danmark, dog ikke visse fjerne postnumre. For Tyskland nævner JS Express DPD og andre kurerer til sidste mil og siger, at over 98% af pakkerne leveres inden for 8 arbejdsdage; historikken der har vist skanninger fra [DHL Paket](carrier:dhl), [iMile](carrier:imile) fra et tysk center og [J&T Express Germany](carrier:j-and-t-de) på tysk. I Frankrig har den vist [Colissimo](carrier:la-poste) på fransk og i Spanien [CTT Express](carrier:ctt-express).

**Storbritannien, Irland, Australien og andre steder.** På visse linjer viser historikken skanninger fra [FedEx](carrier:fedex). I Storbritannien viser JS Express' historik Yodels skanninger; to af dem, `DESPATCHED AND ON ROUTE TO YODEL` og `PARCEL PICKED UP`, kommer mens pakken stadig er på JS Express' lager i Kina. For Australien nævner JS Express Australia Post og Fastway, nu [Aramex Australia](carrier:aramex-au), under 4 kg, og DPEX over 4 kg. JS Express' registrering kan indeholde den lokale kurers nummer, men ikke navnet, og JS Express' side viser ingen af delene. Peek nævner kureren, når nummeret passer til én transportør i dit land, og spørger dit lands postvæsen ved et [internationalt postforsendelsesnummer](guide:tracking-number-formats) (på engelsk — to bogstaver, ni cifre, to bogstaver); mere nedenfor. Hvis Peek ikke nævner en kurer, så spørg sælgeren, hvem der leverer.

Leveringsforsøg, afhentningskort og udleveringssteder følger den lokale kurers regler: JS Express offentliggør ingen. En `到达待取`-række nævner kun landet, så tjek kurerens sporing eller spørg sælgeren, hvor pakken venter.

## JS Express-pakke kommer ikke frem eller sporing står stille

**"未获取到任何数据,请提供有效单号!"** JS Express' engelske side svarer dette på kinesisk ved et ukendt nummer: "ingen data fundet, angiv et gyldigt fragtbrevsnummer". `No track data for now!` betyder endnu ingen skanninger. Peek viser "Waiting for JS Express" for begge og bliver ved med at tjekke. Hvis JS Express to dage senere stadig ikke kender nummeret, og intet andet har svaret, viser Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Tjek nummeret tegn for tegn; hvis der intet sker efter nogle dage, så spørg sælgeren, om pakken er afsendt.

**Fast på `Electronic notification of order creation received.`** JS Express har endnu ikke afhentet pakken. Spørg butikken, hvornår den blev overdraget.

**Fast på `Inbound to customs temporary warehouse`.** Den venter på tolden i dit land. På visse ruter lyder rækkerne `Start Custom clearance Process` og derefter `customs clearance completed`; en tidligere `Under customs clearance, please wait patiently.` er Kinas eksporttold i afgangslufthavnen, så Peek viser "In transit" for den. JS Express sælger sin europalinje og standardlinjen til USA med betalt told (DDP): det opkræver importafgifterne hos butikken på forhånd, så på de linjer bør du ikke blive opkrævet. Hvis en kurer opkræver, så tjek med sælgeren, før du betaler. I EU gælder et ekspeditionsgebyr på €2 pr. produkttype siden 1. november 2026; sælgeren eller den leverende virksomhed betaler det og kan vælte det videre. Se [pakker tilbageholdt i tolden](guide:customs) (på engelsk); hvis pakken ligger der i flere dage, så giv sælgeren besked. Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) (på engelsk) og [sporing af en pakke fra Kina](guide:tracking-from-china) (på engelsk).

**Intet efter `Delivery to local courier`.** Den lokale kurer har pakken. Hvis Peek viser kurerens nummer, slå det op i dennes sporing; ellers spørg sælgeren, hvem der leverer.

**Leveret, men intet kom frem.** Spørg først den lokale kurer (USPS i USA) og derefter sælgeren. På USA-linjen hjælper JS Express med at undersøge en levering, som kureren viser men du ikke har modtaget, men betaler ingen erstatning, så sælgerens egen politik afgør sagen. Se [leveret men ikke modtaget](guide:delivered-not-received) (på engelsk).

**Bortkommet, beskadiget eller returneret.** Sælgeren er JS Express' kunde. Efter JS Express' vilkår reklamerer kunden skriftligt inden for 30 dage efter, at JS Express har modtaget pakken, og for forsikrede pakker gennem sin egen konto. Bed derfor butikken eller markedspladsen om refusion eller en ny pakke uden at vente. En pakke, der ikke kan leveres (ingen hjemme, afvist, forkert adresse, told), sendes tilbage mod betaling, hvis afsenderen beder om det, eller destrueres; på USA-linjen hverken sender JS Express en returneret pakke tilbage til Kina eller ud på ny. På visse ruter betyder `Refused` efterfulgt af `Returned`, at pakken blev afvist på turen og er tilbage på kurerens sorteringscenter, endnu ikke hos sælgeren: Peek viser "Needs attention". Se [bortkomne pakker](guide:lost-parcel) (på engelsk) og [returneret til afsender](guide:returned-to-sender) (på engelsk).

## JS Express-kontaktnummer og kundeservice

Som læst 30. oktober 2026 opgiver JS Express' kinesiske kontaktside følgende. Den engelske kontaktside er ældre og angiver stadig andre numre og adresser.

- **Hotline**: `400-0353-518`, et kinesisk servicenummer, også opgivet til internationale henvendelser. JS Express oplyser ingen åbningstider og siger ikke, om det virker fra udlandet.
- **QQ og WeChat**: virksomheds-QQ `4000353518` og den officielle WeChat-konto `js-express`.
- **Klager**: en formular på den engelske klageside samt samme hotline.
- **Kontorer**: hovedkontor og lager i Suzhou, flere lagre i Kina samt netværkskontorer i Hongkong og i Walnut, Californien. USA-kontorets eneste telefon er den kinesiske hotline.

Reklamationer hos JS Express går gennem sælgeren, der bestilte forsendelsen. Om din ordre spørger du sælgeren; om selve leveringen den lokale kurer.

## Spor en JS Express-pakke med Peek

[Peek](/) genkender et JS Express-nummer på formen: `JSE`, to bogstaver, ti cifre og `YQ`, som ingen anden transportør i kataloget bruger, og spørger JS Express' sporing med det. Har du kun den lokale kurers nummer, så indsæt det i stedet: Peek følger mere end 5.500 transportører.

Peek viser historikken fra JS Express' engelske side, hver skanning med sted samt modtagerlandet, som den side udelader. `到达待取` vises som "Arrived, awaiting collection". Telefonnumre fjernes; navnet på den, der kvitterede, bevares. Peek udelader leveringsfotos og butikkens ordrenummer, som JS Express' registrering kan indeholde. Som forventet levering viser det dagen fra JS Express' estimat; når pakken er ude til levering — inklusive Straightships `Package will be delivered before 9:00pm` — vises ingen dag, da "Out for delivery" allerede betyder i dag. Linjer, der ikke er skanninger, ændrer ikke status.

Peek læser rækker i Kina i Beijing-tid, Straightships i UTC og J&T Express Germanys tyske rækker ved den tidsforskydning, hver række angiver, regner de øvriges tider ud fra sted eller destination og viser dem alle i din enheds tidszone, nyeste øverst.

Når kurerens nummer passer til én transportør i dit land, såsom en USPS-stregkode i USA eller et Straightship-nummer i Canada, viser Peek "Delivery with" den transportør med dens nummer og spørger også den; et internationalt postforsendelsesnummer går til dit lands postvæsen. Mens den transportør kun har forhåndsmeldingen uden egen skanning, vises i stedet "Announced to …, not received yet". Når transportøren viser en skanning, der er mindst lige så ny som JS Express' seneste, følger Peek pakken der, viser begge numre og bevarer JS Express' skanninger. Indtil da bliver den hos JS Express, hvis historik ofte også indeholder kurerens skanninger.

Mens du har pakken åben, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut (hvert 5. når det må åbne JS Express' sporing i en browser) fra kl. 06.00 lokal tid på den dag, pakken går ud til levering, så længe JS Express' egen sporing svarer; ellers hver time. Gennem sporingstjenester tjekkes hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Når en anden transportør overtager leveringen, følger Peek den leverende transportørs rytme. Med SpeedX' nummer for en pakke til USA kan Peek følge den hos [SpeedX](carrier:speedx). Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Peek kan give besked ved hver skanning, kun vigtige trin (told, problemer, "Ready for pickup", ude til levering, leveret og retur) eller "Delivery only". Det kan ikke kontakte JS Express eller sælgeren for dig.

## Spørgsmål om JS Express-sporing

### Hvad er JS Express (急速国际)?

Et kinesisk logistikselskab for grænseoverskridende netsælgere, drevet af `急创速供应链管理（苏州）有限公司`. Det oplyser, at det startede i Hongkong i 2010 og åbnede basen i Suzhou i 2011.

### Hvor kan jeg spore en JS Express-pakke?

I feltet ovenfor eller på JS Express' engelske side "Express Query" på `js-exp.com`. Den kinesiske side beder først om en billedkode.

### Hvad betyder 未获取到任何数据 ved JS Express-sporing?

"Ingen data fundet": JS Express' sporing kender ikke nummeret, enten på grund af en tastefejl eller fordi JS Express ikke har modtaget det endnu. Tjek det med sælgeren.

### Hvem leverer JS Express-pakker i mit land?

En kurer i dit land. JS Express' historik viser USPS, GOFO eller SpeedX i USA, Straightship i Canada, Yodel i Storbritannien, DHL, iMile eller J&T Express i Tyskland, Colissimo i Frankrig og CTT Express i Spanien samt FedEx på visse ruter. Andre steder må du spørge sælgeren, hvilket firma der leverer.

### Hvem skal jeg kontakte om en bortkommet JS Express-pakke?

Sælgeren, du bestilte hos: denne bestilte fragten hos JS Express og indgiver reklamationer. JS Express' hotline, `400-0353-518`, er et kinesisk nummer.

:::sources
- [JS Express: 急速国际 (forside)](https://www.js-exp.com/) – driftsselskab
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Suzhou 2011, grænseoverskridende e-handel
- [JS Express: 企业介绍 (præsentation)](https://www.js-exp.com/index.php?page=6) – Suzhou 2011, filialer, platforme
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – engelsk sporing, hvad den viser, dens svar
- [JS Express: 快件查询 (sporing)](https://www.js-exp.com/index.php?page=19) – billedkode
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – kundens reklamationer, 30 dage, uleverlige pakker
- [JS Express: 投保理赔 (forsikringskrav)](https://www.js-exp.com/index.php?page=29) – 30 dage fra JS Express modtager pakken, krav fra kundens konto
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – formular, hotline
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – hotline, QQ, WeChat, ældre numre og adresser
- [JS Express: 联系我们 (kontakt os)](https://www.js-exp.com/index.php?page=35) – hotline for internationale henvendelser, QQ, WeChat, kontorer
- [JS Express: 国际专线 (internationale linjer)](https://www.js-exp.com/index.php?catid=13) – Tysklandslinje: DPD m.fl., over 98% inden for 8 arbejdsdage; Australienlinje: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (USA-linje)](https://www.js-exp.com/index.php?aid=27) – betalt told (DDP), returer hverken sendes tilbage til Kina eller ud igen, leveret men ikke modtaget
- [JS Express: 急速欧洲专线 (Europalinje)](https://www.js-exp.com/index.php?aid=35) – lande, betalt told (DDP), fjerne postnumre
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway blev til Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 pr. produkttype fra 1. november 2026, betales af sælger eller leveringsfirma, kan væltes videre
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – afsendere eller modtagere, fra 7 dage
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformater, skanningstekster og trin, tidszoner (J&T Express Germanys tyske rækker ved angivet forskydning siden 9. november), skanninger fra USPS, GOFO, SpeedX, Straightship, Yodel, DHL, iMile, J&T Express Germany, FedEx, Colissimo og CTT Express, unavngiven kurers hub-, depot-, mislykkede leverings-, omdirigerings- og undtagelsesskanninger, unavngiven amerikansk partners hubskanninger, iMiles tyske centre, browser-fallback, told, afvisninger og returer, kurerens nummer, hvad Peek viser og hvordan det overdrager en pakke
:::
