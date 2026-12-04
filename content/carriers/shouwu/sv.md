---
title: Shouwu spårning: SWECN…YQ-nummer, statusar och leverans
description: Spåra ett paket från Shouwu International (守务国际) från Kina: hur SWECN…YQ-numret ser ut, vad statusarna betyder och vem som levererar paketet.
slug: shouwu-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, även SWE) är ett logistikföretag i Shanghai som skickar paket för webbutiker i Kina till Europa och USA, där en lokal post eller budfirma levererar dem. Om en butik skickade din beställning med Shouwu börjar numret med SWECN och slutar med YQ: klistra in det i rutan ovan eller i Shouwus spårning på [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Butiken ger dig numret tillsammans med din beställnings leveransuppgifter.

## Shouwu-spårningsnummer: hur det ser ut

Shouwus fraktsedlar består av SWECN, tolv siffror och YQ, totalt 19 tecken. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, tolv siffror och YQ: en Shouwu-fraktsedel. |
| `SWECN48291057364YQ` | Bara elva siffror: inte Shouwus format. Kontrollera om en siffra saknas. |
| `JSEAA4829105736YQ` | Slutar också på YQ men börjar med JSE: ett nummer från [JS Express](carrier:js-express). |

Även andra kinesiska speditörer låter sina fraktsedlar sluta på YQ, med egna inledande bokstäver och, i Peeks katalog, oftast tio siffror. SWECN och tolv siffror utmärker Shouwu. Mellanslag, bindestreck och små bokstäver spelar ingen roll i Peek.

**Var du hittar det.** Om det inte finns i butikens leveransmejl eller på din ordersida, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**Du kan få budfirmans nummer i stället.** Shouwu låter säljaren välja vilket nummer som skickas vidare: Shouwus eget, som följer paketet från start till mål, eller numret hos den budfirma som levererar i ditt land. Ett Shouwu-paket kan därför nå dig under ett nummer från [Royal Mail](carrier:royal-mail), Yodel eller [Evri](carrier:evri) i Storbritannien, eller ett [USPS](carrier:usps)-nummer i USA. Klistra in det ändå: Peek följer över 4 500 transportörer.

**En spårningslänk.** Shouwus knapp "Copy Link" ger en länk till dess spårning med `?q=` och numret. Den öppnar det paketet, och du kan klistra in hela länken i Peek. Shouwus spårning tar emot upp till 40 nummer på en gång, ett per rad.

## Shouwus spårningsstatusar förklarade

Shouwus spårning är på engelska under en kinesisk rubrik. Den visar en status och destinationslandet för varje paket och därefter varje skannings tidpunkt och formulering, men inte platsen.

| Shouwus status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Not Found` | Shouwu har inget registrerat på numret ännu: "We seem can't identify the number." | "Waiting for Shouwu International" |
| `Preparing` | Shouwu förklarar det som ett paket som lämnats till dess lager i Kina, eller som vägs och förseglas där. Det kan visas redan före första skanningen. | "Label created", därefter "Received by carrier" efter partnerns upphämtning eller en lagerskanning |
| `In Transit` | Allt från överlämning till en transportör till tull och resan inom ditt land. | "In transit", eller den nyaste skanningens steg, som "At customs"; "Label created" så länge bara orderdata och `Carrier received the shipment` finns |
| `Undelivered` | Ett leveransförsök misslyckades. | "Delivery attempted", eller "Ready for pickup" eller "Returned to sender" om den nyaste skanningen säger det |
| `Delivered` | Levererat till mottagaren. | "Delivered" |

Shouwu kallar sina statusar "auto-judged by the system" och "only for information reference use". Skanningarna berättar mer:

| Shouwu säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Säljaren har bokat paketet. Shouwu har det inte ännu. | "Label created" |
| `Carrier received the shipment` | Shouwu skriver detta två timmar efter orderdata, dagar före första lagerskanningen: ingen har paketet ännu. | "Label created" |
| `Picked up by Shipping Partner` | Shouwus fraktpartner har hämtat paketet hos säljaren: första skanningen efter orderdata. | "Received by carrier" |
| `Arrival processing center` | Shouwus lager i Kina har tagit emot paketet. | "Received by carrier" |
| `Package processing completed` | Lagret är klart med paketet före flyget. | "Received by carrier" |
| `Shipment started the customs clearance process at origin` | Exportklarering i Kina har påbörjats, ett rutinsteg före flyget. Tullen håller inte kvar paketet. | "In transit" |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Skickat från omlastningslagret till flygplatsen, där Kinas exportklarering pågår: inte ditt lands tull. | "In transit" |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kina har klarerat det för export; inget hålls kvar. | "In transit" |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | På avgångsflygplatsen efter exportklarering, lastas ombord på ett flyg. | "In transit" |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | På flygplatsen i Shanghai och sedan utfluget från Kina. | "In transit" |
| `The ship has already set sail` | På en sjölinje: fartyget har lämnat Kina efter exportklarering och innan det når hamnen utomlands. | "In transit" |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Landat i ditt land. | "In transit" |
| `NOA received` | Agenten i ditt land har fått flygbolagets ankomstavi; tull följer härnäst. | "In transit" |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Ditt lands tull klarerar paketet. | "At customs" |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Ditt lands tull har släppt igenom det. | "In transit" |
| `Scheduled For Delivery` | Shouwus rad efter importklarering, dagar före budfirmans depå och runda: leverans är planerad, inte påbörjad. | "In transit" |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Överlämnat till budfirman som levererar i ditt land, inte levererat till dig ("deliverey" är Shouwus stavning). | "In transit" |
| `Your consignment has been picked up` | Budfirman har hämtat det från Shouwus depå utomlands efter tullen: inte upphämtningen hos säljaren (den är `Picked up by Shipping Partner` i början) och inte att du hämtat det. | "In transit" |
| `Picked up` | I USA har FedEx hämtat paketet från Shouwus depå efter importklarering (raden anger ort och postnummer). Inte upphämtningen hos säljaren (`Picked up by Shipping Partner`) och inte en upphämtning av dig. | "In transit" |
| `Arrived at FedEx location`, `Departed FedEx location` | FedEx egna skanningar på sina anläggningar i USA efter att det hämtat paketet från Shouwus depå. | "In transit" |
| `The shipment has been processed in the destination parcel center` | DHL har sorterat det på paketcentralen som betjänar din adress inför leveransrundan. | "In transit" |
| `Mis routed` | Budfirman som levererar i Tyskland skickade paketet till fel anläggning och skickar det vidare: en försening, inget stopp. Leveransrundan kan fortfarande ske samma dag. | "In transit" |
| `Out for delivery` | På den lokala budfirmans leveransrunda. | "Out for delivery" |
| `Abnormal delivery` | Rundan kunde inte leverera. Budfirmans orsak följer som en egen skanning inom vinkelparenteser, som `<Incorrect address.>`. | "Delivery attempted" |
| `The recipient is unknown` | DHL:s runda i Tyskland hittade ingen sådan mottagare på adressen; paketet går tillbaka. | "Delivery attempted" |
| `Shipment will be returned to origin-Bad address` | DHL skickar tillbaka paketet eftersom det inte kunde hitta adressen: på väg tillbaka, inte hos avsändaren ännu. Fråga säljaren. | "Needs attention" |
| `Delivered by post man`, `This parcel has been delivered` | Den lokala posten eller budfirman har levererat det. | "Delivered", så snart Shouwus status säger `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL har levererat det direkt från paketcentralen till en företagsadress. Om DHL hade skickat tillbaka paketet betyder samma rad att returen nått avsändaren. | "Delivered", eller "Returned to sender" efter en retur |

När iMile levererar i Italien återger Shouwus historik iMiles rader med centralen inom 【】-parenteser (din kan nämna en annan central än Milan center eller ROM 10):

| Shouwu säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `【Milan center】Received.` | iMiles central har tagit emot paketet. | "In transit" |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Skickat vidare till iMiles utkörningsstation och sedan anlänt dit. | "In transit" |
| `【ROM 10】Shipment out for delivery.` | På iMiles leveransrunda. | "Out for delivery" |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Föraren träffade dig inte hemma och paketet är tillbaka på utkörningsstationen. | "Delivery attempted" |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Efter två misslyckade rundor skickar stationen tillbaka det till iMiles central. | "In transit" |
| `Back to Sender for reason: wrong recipient address or address related problem` | Efter misslyckade rundor skickar iMile tillbaka paketet, här på grund av adressen (en annan orsak kan stå efter kolonet): på väg tillbaka, inte hos avsändaren ännu. Fråga säljaren. | "Needs attention" |
| `【Milan Transit Center】Order Closed.` | iMile stänger leveransuppdraget utan att leverera; fråga säljaren. | "Needs attention" |

**När DPD levererar.** På en linje som [DPD](carrier:dpd-de) levererar fortsätter Shouwus historik med DPD:s formuleringar, var och en avslutad med punkt: `In transit.`, därefter `At parcel delivery centre.`, DPD:s depå som levererar, före rundan och igen efter en missad runda ("In transit"), samt `Out for delivery.` ("Out for delivery"). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` är en runda som misslyckades på grund av fel adress: paketet går tillbaka till DPD:s depå, inte till avsändaren ("Delivery attempted").

**Rader på kinesiska.** Vissa paket får även rader som Shouwu skriver på kinesiska och som Peek visar som skrivna. `货物电子信息已经收到` (varornas elektroniska data mottagna) kommer med orderdata: "Label created". Därefter, alla "In transit": `申报过港中` efter en batchkod (partiet är deklarerat för vägen till Hongkong), `已到港，安排航班中` (vid avresehamnen, väntar på flyg), `预计23号的航班` (bokat flyg, här den 23:e; med `二程` framför för andra delsträckan), `航班已飞` och `二程航班已飞` (flyget, eller andra delsträckans flyg, har avgått) samt `已落地` (landat). `已落地，清关提货中` (landat, under klarering och hämtning från flygbolaget) är "At customs"; `清关完成` (klarerat) och `已交仓扫描` (inskannat på den levererande budfirmans depå) är "In transit" igen.

**Tider som slår fel med flera timmar.** Shouwus system registrerar varje skannings lokala tid som om den vore Pekingtid, även skanningar utomlands, och dess spårning visar det i din tidszon. Därför ser en skanning i Storbritannien eller USA ut att ske timmar för tidigt och flygresan ser timmar kortare ut. Gå efter radernas ordning. Peek räknar ut varje skannings klocka utifrån platsen eller delsträckan paketet var på och visar dem i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och namnet på tidszonen.

## Vem levererar Shouwu-paket

Shouwu uppger att det samarbetar direkt med USPS, Royal Mail, La Poste, DHL, DPD och Hermes. Dess linjesidor på kinesiska namnger budfirmorna per land:

- **Storbritannien.** De brittiska linjerna täcker hela Storbritannien. Deras slutleverantörer är Royal Mail, Yodel och Evri (stavat ERVI där); linjen för varor med batterier går huvudsakligen med Royal Mail.
- **USA.** De amerikanska linjerna täcker hela landet och levereras huvudsakligen av USPS; i historiker som Peek läst levererar även [FedEx](carrier:fedex) där.
- **Europeiska unionen.** Shouwu har även linjer till Tyskland, som huvudsakligen levereras av [DHL](carrier:dhl), [Hermes](carrier:hermes-de) eller [DPD](carrier:dpd-de) beroende på linje, Frankrike (huvudsakligen [Colissimo](carrier:la-poste)), Nederländerna (huvudsakligen DHL), Sverige (huvudsakligen [Early Bird](carrier:early-bird)) och Italien (en ekonomilinje på 10 till 12 arbetsdagar levererad av UniUni och [Poste Italiane](carrier:poste-italiane); i historiker som Peek läst levererar även [iMile](carrier:imile) där med raderna ovan). Även här kan säljaren ge dig budfirmans nummer.
- **Irland, Kanada och Australien.** Shouwu listar ingen linje för dem och namnger ingen budfirma. Fråga säljaren vem som levererar.

Shouwus spårning ger varken namn eller nummer för budfirman, utöver vad en skannings text eventuellt säger.

**Missade leveranser.** Försök, avier och utlämningsställen följer budfirmans regler. Under `Undelivered` säger Shouwus spårning åt dig att genast kontakta transportören för en ny leverans eller hämta paketet före transportörens tidsfrist, annars "might be returned to the sender". Shouwus linjevillkor för Storbritannien och USA på kinesiska säger att ett paket som inte kan levereras inte skickas tillbaka till Kina utan förstörs som standard. Reagera hursomhelst snabbt på en avi. Se [missad leverans](guide:missed-delivery) och [outhämtade paket](guide:uncollected-parcel).

## Shouwu-paket kommer inte fram eller spårningen har stannat

**`Not Found`.** Shouwu anger fyra orsaker: det har inte tagit emot paketet än, inte skannat det än, numret är fel eller paketet skickades för så länge sedan att spårningen är borta. Behandlingen tar enligt Shouwu oftast några dagar. Peek visar "Waiting for Shouwu International" och fortsätter kontrollera. Om Shouwu fortfarande inte känner till numret två dagar senare och inget annat har svarat på det visar Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Kontrollera numret tecken för tecken; om inget kommer efter några dagar, fråga säljaren.

**Fast på `Preparing`, `Shipment information received` eller `Carrier received the shipment`.** Shouwu har inte paketet än, eller har inte skickat iväg det från sitt lager. Fråga säljaren när det lämnades över.

**Fast i tullen.** Efter `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` eller `已落地，清关提货中` väntar paketet på ditt lands tull. På EU-linjerna omfattas varor köpta online utanför EU nu av €3 i tull per produkttyp i paket värda upp till €150 (sedan 1 juli 2026) samt EU:s hanteringsavgift på €2 per produkttyp oavsett värde (sedan 1 november 2026); Shouwus linjesidor anger inte vem som betalar dem. Om du ombeds betala importavgifter, se [paket som hålls i tullen](guide:customs).

**Inget efter `Delivery to local courier`.** Budfirman har paketet, men Shouwus spårning anger inte budfirmans nummer. Be säljaren om budfirmans nummer och klistra in det i Peek. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Levererat, men inget kom.** Shouwus linjevillkor säger att när budfirmans sida visar en leverans som aldrig nådde fram hjälper Shouwu till att undersöka saken men betalar ingen ersättning. Fråga därför budfirman först och sedan säljaren. I USA tar USPS emot en Missing Mail-sökning från avsändaren eller mottagaren från och med 7 dagar efter inlämning. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet eller skadat.** Säljaren är Shouwus kund och måste enligt Shouwus linjevillkor reklamera inom 30 dagar från att Shouwu skickade paketet. För ett paket utan leveransskanning efter att Shouwus lager tagit emot det betalar Shouwu deklarerat värde plus fraktkostnaden, högst 200 yuan per försändelse, och inget för transportskador. Be därför butiken eller marknadsplatsen om återbetalning eller ett nytt paket, och vänta inte. Se [försvunna paket](guide:lost-parcel).

## Shouwus kontaktnummer och kundtjänst

Enligt vad som lästes 30 oktober 2026 är Shouwus webbplats, www.sedel.com, på kinesiska och avsedd för säljare som bokar försändelser. Den listar mobilnummer till huvudkontoret i Shanghai och fem filialer, en QQ-chattlänk och WeChat-koder. Det finns ingen e-postadress, inget kontaktformulär, ingen kontakt på engelska och inget för mottagare. Spårningen anger ingen kontakt alls.

För din beställning, fråga säljaren: det var säljaren som bokade paketet hos Shouwu och som gör reklamationer. För själva leveransen, fråga budfirman i ditt land.

## Spåra ett Shouwu-paket med Peek

[Peek](/) känner igen ett Shouwu-nummer på dess form: SWECN, tolv siffror och YQ, som ingen annan transportör i katalogen använder, och frågar Shouwus spårning med det. Inget konto, postnummer eller telefonnummer behövs.

Peek hämtar paketets skede från Shouwus status, som i tabellerna ovan, och visar destinationslandet samt varje skanning med sin plats, vilket Shouwus sida utelämnar. En plats som innehåller en siffra, som ett postnummer, tas bort. Shouwu ger ingen leveransuppskattning, så Peek visar inget förväntat leveransdatum.

Utan namngiven budfirma visar Peek ingen rad "Delivery with" och lämnar inte över paketet till budfirman, inte ens när historiken återger iMiles rader. Har du budfirmans nummer, lägg till det i Peek som ett eget paket.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut, och upp till var 2:a minut från kl. 6 lokal tid den dag paketet går ut för leverans, medan Shouwus egen spårning svarar; annars varje timme. Genom spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen under samma villkor. Efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om varje skanning, endast viktiga steg (leverans, utlämning, tull, missade försök och returer) eller "Delivery only". Det kan inte kontakta Shouwu eller säljaren åt dig.

## Frågor om Shouwu-spårning

### Vad är Shouwu International (守务国际)?

Ett logistikföretag i Shanghai, 上海守务国际物流有限公司, som skickar paket åt gränsöverskridande webbutiker. Det uppger att det började 2018 som flygfraktspeditör och övergick till e-handelslinjer till Europa och USA 2019.

### Var kan jag spåra ett Shouwu-paket?

I rutan ovan eller på Shouwus engelska spårning på admin.shshouwu.com. Använd hela SWECN…YQ-numret.

### Vem levererar Shouwu-paket i Storbritannien och USA?

En lokal post eller budfirma: Shouwus linjesidor namnger Royal Mail, Yodel och Evri i Storbritannien, och huvudsakligen USPS i USA. För Irland, Kanada och Australien namnger det ingen, så fråga säljaren.

### Hur lång tid tar Shouwu på sig att leverera?

Det beror på vilken linje säljaren valde. Shouwus rikttider är 5 till 8 arbetsdagar på standardlinjen till Storbritannien, 10 till 12 på ekonomi till Storbritannien, 6 till 8 på standard till USA och 8 till 12 på ekonomi till USA. Inom EU är de 4 till 7 arbetsdagar till Tyskland och Frankrike, 4 till 8 till Nederländerna och Sverige samt 10 till 12 till Italien.

### Vem kontaktar jag om ett försvunnet Shouwu-paket?

Säljaren du beställde från: det var säljaren som bokade paketet hos Shouwu och kan reklamera inom 30 dagar från avsändning. Shouwu publicerar ingen kontakt för mottagare.

:::sources
- [Shouwu International: 守务国际包裹追踪 (paketspårning)](https://admin.shshouwu.com/track.html) – engelsk spårning, 40 nummer, statusar och förklaringar, skanningar utan platser, "Copy Link", "Not Found"
- [Shouwu International: 首页 (startsida)](http://www.sedel.com/) – kontaktlista, QQ-chatt, företagsnamn
- [Shouwu International: 关于我们 (om oss)](http://www.sedel.com/about-us.html) – 2018 och 2019, direkta partners
- [Shouwu International: 主营线路 (huvudlinjer)](http://www.sedel.com/main-route.html) – linjer per land
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, val av nummer, 5 till 8 arbetsdagar, ingen retur till Kina, reklamationer
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 till 12 arbetsdagar
- [Shouwu International: 英国带电 (UK, batterier)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – huvudsakligen Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – huvudsakligen USPS, 6 till 8 arbetsdagar, ingen retur till Kina, reklamationer
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 till 12 arbetsdagar
- [Shouwu International: 德国标快 (Tyskland standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – huvudsakligen DHL, val av nummer, 4 till 7 arbetsdagar, reklamationer
- [Shouwu International: 德国经济 (Tyskland economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – huvudsakligen Hermes, 4 till 7 arbetsdagar
- [Shouwu International: 德国带电 (Tyskland, batterier)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – huvudsakligen DPD, 4 till 7 arbetsdagar
- [Shouwu International: 法国标快 (Frankrike standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – huvudsakligen Colissimo, 4 till 7 arbetsdagar
- [Shouwu International: 荷兰标快 (Nederländerna standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – huvudsakligen DHL, 4 till 8 arbetsdagar
- [Shouwu International: 瑞典经济 (Sverige economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – huvudsakligen EarlyBird, 4 till 8 arbetsdagar
- [Shouwu International: 意大利经济 (Italien economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni och Poste Italiane, val av nummer, 10 till 12 arbetsdagar
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tull från 1 juli 2026, €2 hanteringsavgift från 1 november 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – avsändare eller mottagare, från 7 dagar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerform, spårning och länk, statusar, skanningsformuleringar och steg (raderna för export- och destinationsklarering, flygplatslastning och överlämning lästa sedan 9 november, partnerns upphämtning hos säljaren, FedEx upphämtning från USA-depån och fartygets avgång från Kina sedan 14 november, FedEx egna skanningar och DHL:s leverans till företag sedan 15 november), iMiles rader återgivna i Italien (även retur till avsändaren), DPD:s rader, klockor, platser, vad Peek visar
:::
