---
title: iMile spårning: nummer, statusar och vem som levererar
description: Spåra ett iMile-paket: hur iMile-nummer ser ut, vad de engelska skanningarna betyder, vem som levererar i ditt land och hur du når iMile vid stopp.
slug: imile-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

iMile är ett leveransföretag för e-handel som grundades i Dubai 2017. Det fraktar paket över gränser, bland annat från Kina, tullklarerar dem och levererar den sista sträckan med egna bud i vissa länder. Spåra numret på iMiles egen sida, [imile.com/track](https://www.imile.com/en/track), eller i rutan ovan. Numret kommer från butiken, i leveransuppgifterna för din beställning.

## iMile spårningsnummer: hur det ser ut

iMile publicerar inget exempelnummer. Formaten som iMiles paket bär, med påhittade siffror:

| Nummer | Vems det är |
| --- | --- |
| `IM06010000000000` | IM, 0601 och tio siffror: iMile. |
| `IM00000000000000` | IM och 14 siffror: också iMile. |
| `6010125000000` | 13 siffror som börjar med 6, där de nästa sex bildar ett datum (månad, dag, år): iMiles eget fraktsedelsnummer. |
| `49000000000000` | 14 siffror som börjar med 49: sett på iMile-paket i Italien. DPD, BRT och Chronopost använder också 14 siffror, så formen ensam räcker inte, men Peek frågar iMile bland de första. |
| `3000000000000` | 13 siffror som börjar med 3: ofta iMiles, men FAN Courier och andra transportörer börjar också 13-siffriga nummer med 3. Formen ensam räcker inte: Peek frågar iMile tillsammans med dem. |
| `2000000000000` | Andra 13-siffriga nummer: inte ett av iMiles format. Delhivery, Yunda och Korea Post använder 13 siffror. |
| `LP00000000000000` | Inte iMile utan [Cainiao](carrier:cainiao), AliExpress logistikreferens. |

Skriv in det under "TYPE YOUR ORDER NUMBER" på iMiles spårningssida; historiken visas under "ORDER STATUS". Ett nummer som iMile inte känner till lämnar den rutan tom, utan felmeddelande. Hittar du inget nummer, se [var du hittar ett spårningsnummer](guide:find-tracking-number) och fråga sedan butiken.

## Förklaring av iMiles spårningsstatusar

iMiles skanningar nedan har iMiles engelska formuleringar, som Peek läser dem. Namn inom 【】-parenteser är dess centraler eller flygplatskoder, så dina kommer att visa andra platser. Raderna som folk ser, i den ordning ett paket möter dem:

| iMile anger | Vad det betyder för dig |
| --- | --- |
| `Order submitted, pending to receive.` | Säljaren har bokat leveransen. iMile har inte paketet än. |
| `Your order has been picked up.` | iMile har hämtat det hos avsändaren. |
| `【IST】The flight has taken off.` | Har flugit ut; koden är avgångsflygplatsen. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Landat i eller nära ditt land, väntar på tullklarering. |
| `Clearance Processing` | Tullen kontrollerar paketet. |
| `【Milan center】Your order has been received.` | På iMiles första central i mottagarlandet. |
| `Your order has been shipped from 【Milan center】.` | På väg till nästa central eller utkörningsstation. |
| `Parcel is currently being processed.` | På stationen som levererar till ditt område. |
| `Our delivery associate is out for delivery.` | Med budet ute för leverans i dag. |
| `User not at home` | Försöket misslyckades: detta är förarens orsak. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Efter ett misslyckat försök är paketet tillbaka på stationen. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Efter ett misslyckat försök har du kommit överens om att hämta paketet själv. Det har inte rört sig än. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Det väntar på det utlämningsställe raden anger, på den angivna adressen: hämta det med din utlämningskod. "Delivered" betyder till det stället, inte till dig; Peek visar "Ready for pickup". |
| `【Contact Error】need to return.` | Föraren fick inte tag på dig och returen påbörjas. |
| `Your order has been delivered successfully.` | Levererat. |
| `Order delivery failed, returning to sender.` | Det är på väg tillbaka till avsändaren. |
| `【Milan Transit Center】Shipment returned to origin.` | Återlämnat till avsändaren. |

`Order Submited.` betyder samma sak som första raden på ett europeiskt paket; stavfelet är iMiles, liksom i `Your order has assigned delivery drvier.`, som anger föraren innan bilen kör iväg. `Shipment is scheduled to` följt av ett datum inom hakparenteser bokar en leveransdag. `Scheduled Delivery`, mellan en leveransrunda och slutet av försöket eller nästa runda, bokar leveransen igen utan datum: inget flyttas, så Peek behåller den status det hade.

Förarens orsaker till ett misslyckat försök, utöver `User not at home`: `wrong address` (eller, med iMiles detalj inom parentes, `Wrong Address(Insufficient address details)`: adressen saknar uppgifter), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, en rad som börjar med "failed to schedule due to" med en orsak inom hakparenteser, till exempel "noanswer" (föraren kunde inte boka leveransen med dig), och `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Även `Lost order` kan dyka upp som förarens orsak under en utkörning. Det betyder inte i sig att paketet är borta: håll koll på nästa skanningar. För tullstopp, se [tull och importavgifter](guide:customs).

## iMile-leverans i Storbritannien, USA, Irland, Kanada och Australien

iMiles tjänst International Dropship Delivery anger ett "Self-owned last-mile delivery team". Dess rutter från Kina går till Förenade Arabemiraten, Saudiarabien, Mexiko, Oman, Kuwait, Qatar, Bahrain, Libanon, Australien, Jordanien, Sydafrika och Malaysia. Av de länder den här sidan täcker finns bara Australien med på den listan.

**Australien.** iMile har en australisk webbplats och ett bolag, iMile Delivery & Logistic Pty Ltd, i South Granville, New South Wales. Det uppger att det levererar beställningar åt The Nile, en australisk nätbutik, i större australiska städer. Kontaktuppgifterna står nedan.

**Storbritannien.** iMile har en brittisk webbplats och ett bolag med registrerad adress i London, iMile Logistics Co., Ltd. Det publicerar inget brittiskt telefonnummer, ingen e-postadress, inga leveransregler och ingen samarbetspartner.

**USA, Kanada och Irland.** Inget av de tre finns med på iMiles lista över kontor, och iMiles sidor säger inte vem som levererar dess paket där. Fråga butiken vilken transportör som levererar och fortsätt kontrollera iMiles spårningssida.

**Misslyckade försök och upphämtning.** iMile publicerar inga regler för dessa länder om hur många försök det gör, aviseringar eller hur länge det behåller ett paket. De egna skanningarna visar vad som hänt: förarens orsak, sedan paketet tillbaka på stationen, sedan en ny runda, `【Contact Error】need to return.` eller, om du avtalade att hämta det, en rad som anger utlämningsstället där det väntar (se ovan). iMile listar PUDO:er (utlämnings- och inlämningsställen) bland sina tjänster men anger inga i dessa länder. Dess allmänna FAQ, som mestadels är skriven för Förenade Arabemiraten, säger:

- dess kundlinje tar emot "rescheduling requests";
- för att ändra adressen, kontakta kundsupport "before the shipment reaches the final delivery stage" eller använd iMile Online Bot;
- dess leveransbevis är "A photo of the delivered parcel at the drop-off location" och "A digital signature from the recipient (If applicable)".

iMiles spårningssida har en vy för leveransbevis som ber dig bekräfta att du är behörig användare. På iMiles egen sida lägger vissa skanningar under utkörning till förarens telefonnummer eller iMiles kundtjänstlinje. Mer i [missad leverans](guide:missed-delivery).

## iMile-paket uppdateras inte, förlorat eller returnerat

**Ingen spårning än.** Så länge den enda raden är `Order submitted, pending to receive.` har säljaren bokat leveransen men kanske inte lämnat över paketet ännu. Fråga butiken när det skickades.

**Stilla i dagar.** Paket från Kina är ofta tysta mellan flyget, tullen och den första centralen i ditt land. Mer i [spåra ett paket från Kina](guide:tracking-from-china) och [varför spårning slutar uppdateras](guide:tracking-not-updating).

**Tull och avgifter.** På Irland gäller, liksom i hela EU, att en nätbeställning som skickas från utanför EU, till exempel från Kina, har 3 € i tull per varuslag när den är värd 150 € eller mindre (sedan 1 juli 2026) och sedan 1 november 2026 en EU-hanteringsavgift på 2 € per varuslag oavsett värde. iMile anger inte hur tull, moms och avgift betalas för dess paket: butiken vet om de ingick i priset. Vad du betalar och när: [tull och importavgifter](guide:customs).

**Spårningslänken fungerar inte.** iMiles FAQ råder att ladda om sidan eller öppna den i en annan webbläsare, rensa kakor och sedan kontakta kundsupport med ditt ordernummer för en ny länk.

**Levererat men inte där.** Leta efter leveransbevisfotot på iMiles sida, titta runt dörren och fråga grannar, kontakta sedan iMile och butiken. Se [levererat men inte mottaget](guide:delivered-not-received).

**Förlorat, skadat eller returnerat.** iMile publicerar ingen reklamationsprocess för mottagare i dessa länder. Butiken har avtalet med iMile, så be den om återbetalning eller ett nytt paket. Se [förlorat paket](guide:lost-parcel) och, efter `Order delivery failed, returning to sender.`, [returnerat till avsändaren](guide:returned-to-sender).

## iMile kontaktnummer och kundservice

Den 22 oktober 2026 angav iMile dessa kanaler:

- **iMile Chat**: chattknappen längst ned till höger på imile.com öppnar en virtuell assistent som svarar på engelska, arabiska, spanska, italienska, portugisiska, ungerska eller tyska.
- **Australien**: telefon +61 272 557 988, e-post customerservice-aus@imile.me och +61 423796724 endast för WhatsApp-meddelanden.
- **Storbritannien**: inget telefonnummer eller e-post. Det brittiska juridiska meddelandet anger endast företaget och dess registrerade adress.
- **USA, Kanada, Irland**: inga kontaktuppgifter publicerade.
- **Customer Support-formulär**: på imile.com, för "a query or need assistance regarding your shipment", även om det också kräver ett företagsnamn och antal dagliga beställningar.

För själva beställningen är butiken snabbare. Den bokade iMile och kan öppna ett ärende hos dem.

## Spåra ett iMile-paket med Peek

[Peek](/) känner igen `IM0601…`-nummer som iMile direkt. För andra IM-nummer med 14 siffror, för 14-siffriga nummer som börjar med 49 och för 13-siffriga nummer som börjar med 6 eller 3, som även andra transportörer använder, räcker formen ensam inte: klistra in numret ändå, Peek följer mer än 4 500 transportörer. När du lägger till ett frågar Peek de transportörer vars nummer ser ut så, med iMile bland de första för nummer som börjar med 49 och datumformade nummer som börjar med 6, och visar "iMile has this parcel." när iMile känner till det. Om ingen svarar ännu eller fel transportör kommer upp, välj iMile med "Change". Länkar från imile.coms spårningssida (`/track?waybillNo=`) läses som iMile.

Peek läser iMiles spårning på engelska. Det visar status, historiken med centralen eller orten för varje skanning på en karta samt mottagarlandet, där skanningstiderna läses efter det landets klocka och visas i din enhets tidszon. För ett paket som Cainiao fraktar ut ur Kina för iMile lägger Peek till Cainiaos tidigare skanningar (upphämtning, sortering, export, flyg, import) före iMiles historik.

Peek visar dagen som bokats i den nyaste `Shipment is scheduled to`-raden som förväntad leveransdag, fram till ett misslyckat försök, ett problem, ankomst till ett utlämningsställe, leveransen, en retur eller en skanning daterad efter den dagen. Det utelämnar iMiles planerade flyg, leveransbevis, vem som kvitterade, kontakter och betalningsuppgifter, samt tar bort förarens telefon och iMiles kundlinje från skanningar. Etiketter som "Out for delivery" och "Delivery attempted" är Peeks egna; skanningsraderna visas som iMile skrev dem. Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut från kl. 06.00 lokal tid den dag iMile skannar paketet som ute för leverans, medan iMiles egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Det kan inte kontakta iMile eller butiken åt dig.

## Frågor om iMile-spårning

### Var är mitt iMile-paket?

Den senaste skanningen visar dess stadium, och centralen eller flygplatsen inom 【】-parenteser anger var. `Our delivery associate is out for delivery.` betyder att det bör komma i dag; en orsak från föraren efteråt betyder att försöket misslyckades.

### Vem levererar iMile-paket i USA eller Storbritannien?

iMiles sidor säger inte det. Det listar inget kontor eller någon kontakt i USA, och den brittiska webbplatsen ger bara en företagsadress. Fråga butiken vilken transportör som levererar och håll koll på iMiles spårning efter leveransskanningarna.

### Vad betyder Order Submited hos iMile?

Säljaren har skapat leveransordern, men iMile har inte paketet än. Stavfelet är iMiles. `Your order has been picked up.` följer när iMile hämtar det.

### Är iMile seriöst?

Ja. iMile är ett leveransföretag grundat i Dubai 2017 med egen spårningssida och bolag i bland annat Australien, Storbritannien, Tyskland och Italien. I Australien uppger det att det levererar åt nätbutiken The Nile.

:::sources
- [iMile: Home page](https://www.imile.com/en) – grundat i Dubai 2017, gränsöverskridande leverans och tull, PUDO:er, The Nile i Australien
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – spårningssida, "ORDER STATUS", tomt resultat, vy för leveransbevis
- [iMile: FAQs](https://www.imile.com/en/CustomerService/FAQ) – spårning, kundlinje för ombokning, adressändring, Online Bot, leveransbevis, länk fungerar inte
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – eget leveransteam för sista sträckan, rutter från Kina
- [iMile: Office Locations](https://www.imile.com/en/CustomerService/OfficeLocations) – listade länder, bolag i Tyskland och Italien, australisk kundlinje, e-post och WhatsApp, ingen brittisk kontakt
- [iMile: Legal Notice (Australia)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefon, e-post
- [iMile: Legal Notice (United Kingdom)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., endast registrerad adress
- [iMile: Customer Support](https://www.imile.com/en/CustomerService/CustomerSupport) – kontaktformulär och fält
- [iMile: iMile Chat](https://help.imile.com/) – virtuell assistent och språk
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tull per varuslag upp till 150 € sedan 1 juli 2026, 2 € EU-hanteringsavgift sedan 1 november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varuslag liksom de 3 €, oavsett värde
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformat, statusformuleringar, vad Peek visar
:::
