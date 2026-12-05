---
title: JS Express spårning: JSE…YQ-nummer, skanningar och leverans
description: Spåra ett JS Express-paket (急速国际) från Kina: hur ett JSE…YQ-nummer ser ut, vad skanningarna betyder och vem som levererar i USA, Kanada och Europa.
slug: js-express-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, även JS EXP) är ett kinesiskt logistikföretag för gränsöverskridande webbutiker, drivet av 急创速供应链管理（苏州）有限公司 i Suzhou. Om en butik skickade din beställning med JS Express börjar numret med JSE och slutar med YQ: klistra in det i rutan ovan. JS Express fraktar paketet ut ur Kina och en kurir i ditt land levererar det: historiken visar USPS, GOFO eller SpeedX i USA, Straightship i Kanada, Yodel i Storbritannien, DHL, iMile eller J&T Express i Tyskland, Colissimo i Frankrike och CTT Express i Spanien, samt FedEx på vissa linjer.

## JS Express spårningsnummer: så ser det ut

JS Express fraktsedlar består av JSE, två bokstäver, tio siffror och YQ, totalt 17 tecken. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, två bokstäver, tio siffror och YQ: en JS Express-fraktsedel. |
| `JSEAA000000000YQ` | Bara nio siffror: inte JS Express format. Kontrollera om en siffra saknas. |
| `JXCAA0000000000YQ` | Slutar också med YQ, men börjar med JXC: ett [Juxi Express](carrier:juxi-express)-nummer. |

Andra kinesiska speditörer använder samma format med egna inledande bokstäver: FEI för 17FEIA, WNB för WanbExpress, SFC för SFC, CJP för CJ Packet. JSE kännetecknar JS Express. Mellanslag och små bokstäver spelar ingen roll i Peek. Det läser en nolla inskriven som den andra av de två bokstäverna som ett O, och ett O bland de tio siffrorna som en nolla. JS Express spårning kräver hela numret: en del av det ger inga träffar.

**Var du hittar det.** Butiken anger numret i sitt leveransmejl eller på din ordersida. JS Express uppger att de samarbetar nära med Amazon, Walmart, Shopify, eBay, AliExpress, Wish och Shopee. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Ingen länk att dela.** JS Express spårningssidor tar emot numret i ett formulär, så ingen länk öppnar ett enskilt paket: kopiera numret. Den engelska sidan, "Express Query", svarar direkt; den kinesiska ber om en bildkod (验证码) först.

## JS Express spårningsstatusar förklarade

JS Express sida listar varje skanning med tidpunkt, plats inom 【parenteser】 och text, nyast först, med "Latest" överst. Formuleringarna är mestadels på engelska. I den ordning ett paket får dem:

| JS Express säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Butiken har skickat ordrens uppgifter till JS Express. JS Express har inte paketet än. | "Label created" |
| `PRE-ADVICE` | En partner har paketets uppgifter innan JS Express lager har paketet. | Det stadium paketet redan hade |
| `Item has been collected` | JS Express lager i Kina har paketet: första riktiga skanningen. | "Received by carrier" |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sorterat hos JS Express i Kina. | "In transit" |
| `Domestic allocation has begun`, `Under domestic allocation` | Kvar på JS Express lager i Kina, efter sortering och före avfärd. | "In transit" |
| `Waybill Generated for` | Kuriren i ditt land har skapat sin fraktsedel medan JS Express lager i Kina fortfarande har paketet. | "Label created", eller det stadium paketet redan hade, vanligen "In transit" |
| `Arrive at transit center` | Vid JS Express transitcenter i Kina, mellan sortering och avgång. | "In transit" |
| `Item departed from origin.`, `Arrive at international airport to abroad` | På väg ut, sedan på flygplatsen i Kina. | "In transit" |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | På vissa linjer mellan de två ovanstående: ett exportcenter i Kina sorterar och packar paketet, sedan når det utresehamnen i Kina. | "In transit" |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | En anläggning i Kina väger och mäter paketet och skickar det vidare till linjen som flyger det. | "In transit" |
| `Start on-site transportation and shipment` | På flygplatsen i Kina efter ankomsten dit: hanteringen på plats har börjat, innan Kinas exporttull släpper paketet. | "In transit" |
| `Released From Export Customs` | Kinas exporttull är klar. Inte ditt lands tull. | "In transit" |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Flyget har avgått, ibland med mellanlandning och anslutningsflyg. | "In transit" |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Landat i ditt land. NOA är flygplatsens markhanterare som rapporterar ankomsten. | "In transit" |
| `The customs clearance agent is queuing up to pick up the goods` | Tullombudet i ditt land köar vid flygplatsens fraktterminal för att hämta sändningen: varken ombudet eller tullen har den än. | "In transit" |
| `The customs clearance agent has picked up the goods` | Ombudet har hämtat sändningen från fraktterminalen för importförtullning. | "At customs" |
| `The goods have been picked up abroad` | Ombudet i ditt land har tagit sändningen från flygplatsen. Inte en ny upphämtning från säljaren. | "In transit" |
| `Customs clearance agent received the shipment in destnation country.` | Tullombudet i ditt land har mottagit sändningen för importförtullning efter flyget. "destnation" är JS Express egen stavning. | "At customs" |
| `Inbound to customs temporary warehouse` | På ett tullager i väntan på importförtullning. | "At customs" |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Ditt lands tull har släppt igenom det. | "In transit" |
| `Depart from the destination distribution center.` | Ett distributionscenter i ditt land skickar paketet vidare efter tullen. | "In transit" |
| `In transit, it's progressing through post network` | Posten i ditt land transporterar paketet vidare genom sitt nätverk före eventuell utkörning. | "In transit" |
| `collection by overseas warehouse` | JS Express lager i ditt land har tagit emot paketet efter tullen. | "In transit" |
| `Load cargo overseas`, `Vehicles depart from` | Lagret lastar paketet åt kuriren, sedan avgår bilen från platsen som visas med skanningen. | "In transit" |
| `Delivery to local courier`, `Last Mile Delivery` | Överlämnat till kuriren som levererar i ditt land, före dess första skanning. Inte levererat till dig än. | "In transit" |
| `Delivery in progress` | På vissa rutter: transportören i ditt land har paketet efter ankomst till sin station och före utkörningen. Trots orden ännu inte ute för leverans. | "In transit" |
| `到达待取` | JS Express egen status på kinesiska: anlänt, väntar på upphämtning. Platsen anges bara som landet. | "Ready for pickup" |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | JS Express eget meddelande efter misslyckat leveransförsök: adressen är otydlig eller fel. Den ber dig kontakta det lokala kontoret vars telefonnummer JS Express sida visar; Peek utelämnar telefonnummer. | "Needs attention" |

**Kurirens skanningar.** Efter `Delivery to local courier` fortsätter historiken med kurirens egna ord. I USA, USPS: `Accepted at USPS Origin Facility` eller `Accepted at USPS Facility` (dess första skanning, inte en ny försändelse), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX skanningar kommer utan dess namn: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` och `Processing at Designated Facility`, alla "In transit". En annan amerikansk partners skanningar kommer också utan namn: `Arrived at Origin Hub` (dess första nav vid ankomstflygplatsen), `Departed Destination Hub` och `Arrived At Warehouse` (dess sista-milen-lager före utkörningen), alla "In transit". I Kanada, Straightships `Package is received at a Straightship station`, sedan `Package will be delivered before 9:00pm`, chaufförens runda den dagen ("Out for delivery": leverans eller leveransförsök följer), och `Delivered` med orten inom parentes. I Tyskland, DHL:s, på engelska och ibland med punkt i slutet: `The instruction data for this shipment have been provided by the sender to DHL electronically`, dess registrering av paketuppgifterna ("Label created", eller "In transit" om en skanning kom före), sedan `The shipment is in transit to DHL` ("In transit"); ett litet paket kan också få `Die Sendung wurde im Briefzentrum bearbeitet.` på tyska från ett DHL-brevcenter ("In transit"). iMiles förare kan avsluta en runda med `Route not completed` ("Delivery attempted"). J&T Express Germanys kommer på tyska med orterna inuti 【】-parenteser: `【】【】Ihr Sendung wurde abgeholt.` är dess första skanning när det tar över paketet efter flyg och tull; `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (lämnade en plats för nästa) och `【】Die Sendung ist bei【】 angekommen.` (vid ett nav eller leveransdepån före utkörningen) följer, alla "In transit". Där FedEx levererar är `Shipment information sent to FedEx` dess etikett, skriven innan JS Express lager har paketet ("Label created"); `Arrived at FedEx location`, `Left FedEx origin facility` och `On the way` följer ("In transit"). I Ungern följer kurirens `Arrived to HU HUB`, `Linehaul Transit` (transporten från navet till ett sorteringscenter) och `Shipment arrived to sorting centre / Shipment in the sorting centre`, alla "In transit". I Spanien betyder CTT Express `Enviado` på spanska att det skickat paketet vidare efter mottagande och före utkörningen ("In transit").

**En kurir utan namn.** På vissa linjer vidarebefordrar JS Express en levererande kurirs skanningar med versaler utan att ange kuriren eller dess land. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` och `SHIPMENT PROCESSED` är kurirens nav som tar emot paketet, och `DEPARTED FROM DEPOT` att paketet lämnar det mot depån som levererar, alla "In transit". `RECEIVED AT LOCAL DEPOT` är den depån före varje runda och igen efter en missad runda: kurirens egen depå, inte ett utlämningsställe, så Peek behåller statusen från raden före. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` och `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` är misslyckade leveranser ("Delivery attempted"). Vid den tredje ber kuriren dig boka en leverans; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` betyder då att paketet är på väg till den leverans du ordnat ("In transit"). `DELIVERY EXCEPTION` är ett problem vid kurirens nav före utkörning, och `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION`, efter `ARRIVE AT THE WAREHOUSE` ("In transit"), betyder att kuriren håller paketet tills dess uppgifter bekräftats: Peek visar båda som "Needs attention". Om Peek inte visar något kurirnummer, fråga säljaren vem som levererar och vad kuriren behöver.

**Rader som inte är skanningar.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` samt, vid ett europeiskt nav, `Shipment Data Uploaded` och sedan `Processed` är en partners registrering av paketuppgifterna, ibland dagar innan den har paketet. `Consignee Contacted`, skriven i samma stund som leveranskuriren registrerar ett misslyckat försök, är dess samtal eller meddelande till dig: det ändrar inte heller statusen.

**Tidpunkter i fel ordning.** Tidpunkterna saknar tidszon och blandar klockor: Pekingtid i Kina, lokal tid på flygplatser och hos de flesta kurirer samt UTC för Straightship, timmar före Kanadas klockor. Följ radernas ordning, inte tiderna. I Peek visar J&T Express Germanys tyska rader de tider som J&T Express Germanys egen spårning ger.

## Vem levererar JS Express-paket

**USA.** JS Express historik visar [USPS](carrier:usps) som leverantör med USPS skanningar ända till leverans, eller [GOFO](carrier:gofo) med GOFO:s skanningar från dess sorteringscenter till utkörningen, eller [SpeedX](carrier:speedx), vars skanningar inte nämner dess namn. När USPS väl har paketet tar USPS emot en Missing Mail-efterlysning från avsändaren eller mottagaren, från 7 dagar efter inlämning.

**Kanada.** [Straightship](carrier:straightship), en kanadensisk kurir, levererar vissa JS Express-paket; dess skanningar syns i JS Express historik.

**Tyskland, Frankrike och Spanien.** JS Express Europalinje betjänar länder som Storbritannien, Frankrike, Tyskland, Italien, Spanien, Schweiz och Danmark, men inte vissa avlägsna postnummer. För Tyskland nämner JS Express DPD och andra kurirer för slutleveransen och uppger att över 98 % av paketen levereras inom 8 arbetsdagar; historiken där har visat skanningar från [DHL Paket](carrier:dhl), [iMile](carrier:imile) från ett tyskt center och [J&T Express Germany](carrier:j-and-t-de) på tyska. I Frankrike har den visat [Colissimos](carrier:la-poste) på franska och i Spanien [CTT Express](carrier:ctt-express).

**Storbritannien, Irland, Australien och övriga länder.** På vissa linjer visar historiken skanningar från [FedEx](carrier:fedex). I Storbritannien visar JS Express historik Yodels skanningar; två av dem, `DESPATCHED AND ON ROUTE TO YODEL` och `PARCEL PICKED UP`, kommer medan paketet fortfarande ligger på JS Express lager i Kina. För Australien nämner JS Express Australia Post och Fastway, numera [Aramex Australia](carrier:aramex-au), under 4 kg samt DPEX däröver. JS Express datapost kan innehålla den lokala kurirens nummer men inte dess namn, och JS Express sida visar ingetdera. Peek anger kuriren när numret matchar en transportör i ditt land och frågar ditt lands post om ett [försändelsenummer](guide:tracking-number-formats) (två bokstäver, nio siffror, två bokstäver); mer nedan. Om Peek inte anger någon kurir, fråga säljaren vem som levererar.

Leveransförsök, avier och utlämningsställen följer den lokala kurirens regler: JS Express publicerar inga. En `到达待取`-rad anger bara landet, så kontrollera kurirens spårning eller fråga säljaren var paketet väntar.

## JS Express-paket kommer inte fram eller spårningen har fastnat

**"未获取到任何数据,请提供有效单号!"** JS Express engelska sida svarar detta på kinesiska för ett nummer den inte känner igen: "inga data hittades, ange ett giltigt fraktsedelsnummer". `No track data for now!` betyder inga skanningar ännu. Peek visar "Waiting for JS Express" för båda och fortsätter kontrollera. Om JS Express fortfarande inte känner till numret två dagar senare och inget annat svarat på det visar Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Kontrollera numret tecken för tecken; om inget dyker upp efter några dagar, fråga säljaren om paketet har skickats.

**Fastnat på `Electronic notification of order creation received.`** JS Express har inte hämtat paketet än. Fråga butiken när det lämnades över.

**Fastnat på `Inbound to customs temporary warehouse`.** Det väntar på ditt lands tull. På vissa rutter lyder raderna `Start Custom clearance Process` och sedan `customs clearance completed`; ett tidigare `Under customs clearance, please wait patiently.` är Kinas exporttull på avgångsflygplatsen, så Peek visar "In transit" för den. JS Express säljer sin Europalinje och sin standardlinje till USA med betald tull (DDP): det tar in importskatterna från butiken i förskott, så på de linjerna ska du inte bli ombedd att betala dem. Om en kurir ber om betalning, kolla med säljaren innan du betalar. I EU gäller sedan 1 november 2026 en hanteringsavgift på €2 per produkttyp; säljaren eller leveransföretaget betalar den och kan föra över kostnaden på dig. Se [paket fast i tullen](guide:customs); om paketet blir liggande där i dagar, meddela säljaren. Mer i [varför spårning slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Inget efter `Delivery to local courier`.** Den lokala kuriren har det. Om Peek visar kurirens nummer, slå upp det i kurirens egen spårning; annars frågar du säljaren vem som levererar.

**Levererat, men inget har kommit.** Fråga den lokala kuriren först (USPS i USA), sedan säljaren. På sin USA-linje hjälper JS Express till att kontrollera en leverans som kuriren visar men du inte fått, men betalar ingen ersättning för den, så säljarens egna villkor avgör. Se [levererat men inte mottaget](guide:delivered-not-received).

**Borttappat, skadat eller returnerat.** Säljaren är JS Express kund. Enligt JS Express villkor reklamerar kunden skriftligen inom 30 dagar från att JS Express tog emot paketet, och anmäler försäkrade paket via sitt eget konto. Be därför butiken eller marknadsplatsen om återbetalning eller ett nytt paket utan att vänta. Ett paket som inte kan levereras (ingen hemma, nekat, fel adress, tull) skickas tillbaka mot avgift om avsändaren begär det, eller destrueras; på USA-linjen tar JS Express varken tillbaka returnerade paket till Kina eller skickar ut dem på nytt. På vissa rutter betyder `Refused` följt av `Returned` att paketet nekades vid utkörningen och är tillbaka på kurirens sorteringscenter, inte hos säljaren än: Peek visar "Needs attention". Se [borttappade paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## JS Express kontaktnummer och kundtjänst

Per den 30 oktober 2026 visar JS Express kinesiska kontaktsida följande. Den engelska kontaktsidan är äldre och anger fortfarande andra nummer och adresser.

- **Hotline**: 400-0353-518, ett kinesiskt servicenummer som även uppges för internationella frågor. JS Express publicerar inga öppettider och anger inte om det fungerar från utlandet.
- **QQ och WeChat**: företags-QQ 4000353518 och officiellt WeChat-konto js-express.
- **Klagomål**: ett formulär på den engelska klagomålssidan samt samma hotline.
- **Kontor**: huvudkontor och lager i Suzhou, fler lager runt om i Kina samt nätverkskontor i Hongkong och i Walnut, Kalifornien. USA-kontorets enda telefonnummer är den kinesiska hotlinen.

JS Express reklamationer går via säljaren som bokade paketet. För din beställning, fråga säljaren; för själva leveransen, fråga den lokala kuriren.

## Spåra ett JS Express-paket med Peek

[Peek](/) känner igen ett JS Express-nummer på formatet — JSE, två bokstäver, tio siffror och YQ, som ingen annan transportör i katalogen använder — och frågar JS Express spårning med det. Har du bara den lokala kurirens nummer, klistra in det i stället: Peek följer mer än 5 500 transportörer.

Peek visar historiken från JS Express engelska sida, varje skanning med plats, samt mottagarlandet som den sidan utelämnar. `到达待取` visas som "Arrived, awaiting collection". Telefonnummer tas bort; namnet på den som kvitterat behålls. Peek utelämnar leveransfoton och butikens ordernummer som JS Express post kan innehålla. Som förväntad leverans visar det dagen i JS Express uppskattning; så snart paketet är ute för leverans, inklusive Straightships `Package will be delivered before 9:00pm`, visas ingen dag eftersom "Out for delivery" redan betyder idag. Rader som inte är skanningar ändrar inte statusen.

Peek läser rader i Kina i Pekingtid, Straightships i UTC och J&T Express Germanys tyska rader med den tidsförskjutning varje rad anger, räknar ut övrigas klocka utifrån plats eller destination och visar alla i din enhets tidszon, nyast först.

När kurirens nummer matchar en transportör som verkar i ditt land, som en USPS-streckkod i USA eller ett Straightship-nummer i Kanada, visar Peek "Delivery with" den transportören med dess nummer och frågar den också; ett internationellt försändelsenummer går till ditt lands post. Medan den transportören bara har förhandsbeskedet utan egen skanning visas i stället "Announced to …, not received yet". Så snart transportören visar en skanning som är minst lika ny som JS Express senaste följer Peek paketet där, visar båda numren och behåller JS Express skanningar. Fram till dess stannar det hos JS Express, vars historik ofta även innehåller kurirens skanningar.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut (var 5:e minut när det måste öppna JS Express spårning i webbläsare) från kl. 6 lokal tid den dag paketet går ut för leverans, medan JS Express egen spårning svarar; annars varje timme. Via spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen under samma villkor. När en annan transportör tar över leveransen följer Peek den levererande transportörens takt. Med SpeedX nummer för ett paket till USA kan Peek följa det hos [SpeedX](carrier:speedx). Efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nytt i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om varje skanning, bara viktiga steg (tull, problem, "Ready for pickup", utkörning, leverans och retur) eller "Delivery only". Peek kan inte kontakta JS Express eller säljaren åt dig.

## Frågor om JS Express spårning

### Vad är JS Express (急速国际)?

Ett kinesiskt logistikföretag för gränsöverskridande webbsäljare, drivet av 急创速供应链管理（苏州）有限公司. Det uppger att det startade i Hongkong 2010 och öppnade sin bas i Suzhou 2011.

### Var kan jag spåra ett JS Express-paket?

I rutan ovan, eller på JS Express engelska sida "Express Query" på js-exp.com. Den kinesiska sidan kräver först en bildkod.

### Vad betyder 未获取到任何数据 hos JS Express spårning?

"Inga data hittades": JS Express spårning känner inte igen numret, på grund av ett skrivfel eller för att JS Express ännu inte tagit emot paketet. Kontrollera det med säljaren.

### Vem levererar JS Express-paket i mitt land?

En kurir i ditt land. JS Express historik visar USPS, GOFO eller SpeedX i USA, Straightship i Kanada, Yodel i Storbritannien, DHL, iMile eller J&T Express i Tyskland, Colissimo i Frankrike och CTT Express i Spanien, samt FedEx på vissa linjer. På andra håll frågar du säljaren vilket företag som levererar.

### Vem kontaktar jag om ett försvunnet JS Express-paket?

Säljaren du beställde från: den bokade paketet hos JS Express och gör reklamationen. JS Express hotline, 400-0353-518, är ett kinesiskt nummer.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – driftsbolag
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Suzhou 2011, gränsöverskridande e-handel
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Suzhou 2011, kontor, plattformar
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – engelsk spårning, vad den visar, svar
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – bildkod
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – kundreklamationer, 30 dagar, ej levererbara paket
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dagar från JS Express mottagande, reklamation från kundens konto
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – formulär, hotline
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – hotline, QQ, WeChat, äldre nummer och adresser
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – hotline för internationella frågor, QQ, WeChat, kontor
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – Tysklandslinje: DPD m.fl., över 98 % inom 8 arbetsdagar; Australienlinje: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – betald tull (DDP), returer skickas varken tillbaka till Kina eller ut igen, levererat men ej mottaget
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – länder, betald tull (DDP), avlägsna postnummer
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway blev Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 per produkttyp från 1 november 2026, betalas av säljaren eller leveransföretaget, kan föras vidare
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – avsändare eller mottagare, från 7 dagar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat, skanningstexter och stadier, klockor (J&T Express Germanys rader enligt angiven tidsförskjutning sedan 9 november), USPS, GOFO, SpeedX, Straightship, Yodel, DHL, iMile, J&T Express Germany, FedEx, Colissimo och CTT Express skanningar, namnlös kurirs nav-, depå-, missad-leverans-, omdirigerings- och avvikelseskanningar, namnlös USA-partners navskanningar, iMiles tyska center, webbläsarfallback, tull, nekanden och returer, kurirens nummer, vad Peek visar och hur det lämnar över ett paket
:::
