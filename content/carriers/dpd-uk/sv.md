---
title: DPD UK spårning: statusar, Pickup-ombud och kontakt
description: Spåra ett paket från DPD UK med paketnummer eller avi: vad varje status betyder, 1-timmes Predict-tidsfönster, 6 000+ Pickup-ombud och 0121 275 0500.
slug: dpd-uk-spara-paket
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (en del av Geopost och La Poste-gruppen) levererar paket i hela Storbritannien åt nätbutiker. Spåra ditt paket på [DPD:s spårningssida](https://track.dpd.co.uk/) med dess paketnummer (de som syns har 14 siffror, många börjar på `1550` eller `1597`) eller numret från en "sorry we missed you"-avi tillsammans med postnummer, eller klistra in paketnumret i rutan ovan. På leveransdagen skickar DPD Predict ett entimmes leveransfönster via sms och mejl, och låter dig styra om paketet till en granne, en säker plats eller ett av fler än 6 000 DPD Pickup-ombud.

## Var hittar jag mitt DPD-spårningsnummer?

Butiken som skickade paketet har numret. Du kan också trycka på länken i DPD:s mejl eller sms. Om föraren lämnade ett "sorry we missed you"-kort står numret bredvid streckkoden, och DPD:s spårningssida tar emot det kortnumret också. Tappat bort det? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

DPD:s egna sidor beskriver inte nummerformatet. De paketnummer som syns i DPD UK:s spårning har 14 siffror, och många börjar på `1550` eller `1597`; DPD:s sida kan skriva ut en kontrollsiffra eller bokstav efter dem.

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `15501234567890` | Ett DPD UK-paketnummer: 14 siffror som börjar på `1550` (eller `1597`). |
| `15501234567890Q` | Samma nummer med DPD:s kontrolltecken på slutet. |
| `19999999999980` | Vilka andra 14 siffror som helst: kan vara DPD UK, ett annat DPD-land eller en annan transportör. |

Andra DPD-länder använder också 14 siffror, liksom [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR och BRT, så siffrorna i sig bevisar inte vem som har ditt paket. DPD:s meddelanden gör det: deras sms kommer nu från "DPD UK" (eller "DPD Local" eller "DPDgroup UK"), med butikens namn i texten. DPD Local är DPD:s systermärke. På Irland går paket med [DPD Ireland](carrier:dpd-ie), som har sina egna nummer.

## DPD:s spårningsstatusar förklarade

DPD UK:s spårning finns bara på engelska. Här är raderna som de flesta paket visar, i ordning:

| DPD säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Butiken har bokat leveransen. DPD har inte paketet än. | "Label created" |
| `We've received your order details, and we're expecting your parcel shortly` | Etiketten är bokad, och DPD räknar med att avsändaren lämnar in paketet hos en DPD Pickup Shop. | "Label created" |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Paketet lämnades in hos en DPD Pickup Shop. | "Received by carrier" |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD har hämtat det och kör det till en depå, eller vidare mot dig. | "In transit"; depåraden visar "Received by carrier" när ingen inlämning i Pickup Shop kom före den |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | På en DPD-depå för sortering. | "In transit" |
| `Your parcel is at our depot ready for delivery` | På depån, redo för sin leveransrunda. Senare lyder samma rad `Your parcel is at our depot`. | "In transit" |
| `A notification has been sent to advise you when the delivery will take place` | DPD har skickat sitt sms eller mejl med leveransdag eller entimmesfönster. | Föregående status ligger kvar |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Du valde en annan leveransdag, ibland med klockslag. Dag och tid varierar. | Föregående status ligger kvar |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Ute för leverans i dag, med tiden DPD räknar med att komma när de anger en. Tiderna varierar. | "Out for delivery" |
| `As requested, your parcel will now be left in your selected safe place` | Du (eller inställningarna i din DPD-app) valde en säker plats, och föraren lämnar paketet där. | Föregående status ligger kvar |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Föraren kunde inte leverera och kommer tillbaka på den dag DPD anger; dagen varierar. DPD:s rad anger även förarens namn, som Peek utelämnar. | "Delivery attempted" |
| `Your parcel has been delivered` | Levererat. Rubriken lägger till tid och dag. | "Delivered" |
| `Your parcel is waiting for you at home (left in safe place)` | Levererat och lämnat på din säkra plats. | "Delivered" |
| `Your delivery has been cancelled` | Avsändaren avbokade leveransen. DPD ber dig kontakta den angivna butiken. | "Needs attention" |

`We have X-rayed your parcel as part of our normal security procedures` är en rutinskanning: inget att göra ("In transit" i Peek). På ett paket som DPD UK skickar utomlands betyder `Your parcel has left our sortation facility and is on it's onwards journey` (DPD:s stavning) att det har lämnat Storbritannien, och historiken visar sedan leveranspartnerns rader: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` och `Duties and Taxes paid` ("At customs" i Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` ("Out for delivery") och `The parcel has been delivered` ("Delivered"). Rader utan steg inom parentes visas som "In transit".

## DPD:s leveransalternativ, Pickup-ombud och missade leveranser

**Predict.** DPD skickar ett entimmes leveransfönster via sms och mejl. Det kommer på leveransdagen när föraren har lastat bilen, oftast senast kl. 12:00. En livekarta snävar sedan ner det till ett 15-minutersfönster. Själva tidsfönstret går inte att ändra.

**Ändra leveransen.** Kvällen innan och på leveransdagen låter sms:et, mejlet eller DPD-appen dig välja en annan dag, en granne, en säker plats eller en DPD Pickup Shop, eller uppgradera till leverans före 10:30 eller före 12:00, på eftermiddagen, eller på en lördag eller söndag. Om avsändaren krävde signatur erbjuds vissa av dessa val inte. För att skicka det till [en annan adress](guide:change-delivery-address), kontakta butiken.

**Inte hemma.** DPD provar automatiskt en granne. Deras villkor definierar en granne som någon som bor eller arbetar inom 50 meters gångavstånd. Du kan ange en föredragen granne eller säker plats i förväg. Annars lämnar föraren en avi, och du kan välja ett nytt datum, en säker plats, en granne eller en Pickup Shop med ditt referensnummer och postnummer. DPD:s sidor anger inte hur många försök de gör. Om du var hemma och föraren inte kom visar DPD:s spårningssida var föraren lämnade "sorry we missed you"-avin och låter dig välja ny leverans eller upphämtning; föraren kan inte komma tillbaka samma dag. Säger spårningen levererat men du hittar inte paketet? Kolla din säkra plats och hos grannarna först, eftersom DPD provar en granne automatiskt, och se sedan [levererat men inte mottaget](guide:delivered-not-received).

**Pickup-ombud.** DPD har fler än 6 000 Pickup-ombud, inklusive butiker hos Sainsbury's, Post Office, Co-op, Morrisons, Argos och Matalan. Ett paket som du styr om dit är vanligtvis klart nästa dag. Ta med två legitimationer: fotolegitimation och något med din adress, till exempel en el- eller vattenräkning. DPD:s spårningssida visar vilket datum du senast måste hämta det; DPD publicerar inget fast antal dagar. DPD-appen erbjuder också leverans till paketskåp.

## DPD-paket inte levererat, försenat eller skadat

**Förseningar.** DPD:s leveranstider är uppskattningar. När det är försening i ditt område kan spårningssidan visa det med ett nytt beräknat datum, och DPD:s [Service Disruption-sida](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) kollar ditt postnummer. Om inget rör sig på flera dagar, läs [varför spårningen slutar uppdateras](guide:tracking-not-updating) och fråga butiken.

**Försvunnet eller skadat.** Butiken har avtalet med DPD, så det är den som reklamerar. Enligt DPD:s villkor måste avsändaren anmäla förlust eller skada inom 14 dagar från avsändandet och lämna in kravet inom ett år. Spara emballaget och ta bilder. För ett försvunnet paket kan DPD be dig skriva under ett brev som bekräftar att det aldrig kom fram.

**Inte levererat.** DPD får returnera ett paket de inte kan leverera efter minst 5 kalenderdagar.

**Importavgifter.** Paket från länder utanför Storbritannien kan medföra moms eller tull, som faktureras av leveransföretaget. GOV.UK uppger att det företaget normalt håller paketet i ungefär 3 veckor och sedan skickar tillbaka det till avsändaren om det förblir obetalt.

> DPD ber dig aldrig betala en "redelivery fee" via en länk i mejl, sms eller iMessage. Ett meddelande från en mejladress eller ett slumpmässigt nummer i stället för "DPD" är bedrägeri. Vidarebefordra misstänkta sms till 7726. DPD säger att de nu skickar sina uppdateringar via WhatsApp, eller som sms om du inte använder WhatsApp, aldrig via iMessage, och att deras länkar bara använder deras egna sajter dpd.co.uk, dpdlocal.co.uk och dpdgroup.co.uk: snarlika stavningar är bedrägerier. Rapportera misstänkta mejl till report@phishing.gov.uk.

## DPD UK kontaktnummer och kundtjänst

Enligt uppgifterna på dpd.co.uk den 14 november 2026:

- **Telefon:** 0121 275 0500, måndag till fredag 8:00 till 18:30, lördag 8:00 till 16:00, söndag 9:00 till 15:00, utom helgdagar. DPD räknar med 5 till 10 minuters väntetid. Ha ditt paketnummer och postnummer redo.
- **Chatt:** på [kontaktsidan](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), som enligt sidan är öppen dygnet runt 24/7; ange referensnummer och leveranspostnummer för att starta den.
- **DPD-appen:** chatta eller ring från knapparna under spårningskartan; DPD säger att ett samtal från appen går först i kön.
- **Post:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Spåra DPD UK-paket med Peek

[Peek](/) känner igen ett 14-siffrigt DPD-nummer, men formatet delas av flera, så Peek frågar de transportörer som använder det om de känner till numret: DPD UK först när numret börjar på `1550` eller `1597`, annars först de transportörer som betjänar ditt land. När DPD UK känner till det säger transportörsraden DPD UK "has this parcel" och Peek följer det där. Om raden säger "not found yet · Peek keeps checking" eller nämner en annan transportör, tryck på "Change" och välj "DPD UK". En länk från track.dpd.co.uk eller tracking.dpd.co.uk med `reference=` eller `parcelNumber=` anger DPD UK direkt. Order- och upphämtningsreferenser som kräver postnummer spåras inte.

DPD UK:s skanningar har ingen tidszon: Peek läser dem i brittisk tid, visar dem i din tidszon och listar DPD:s egen historik. På peektracker.com och i iPhone- och Android-apparna slutar historiken med "Times are in your time zone:" och dess namn. Statusarna behåller DPD:s engelska ordalydelse, och en avbokad leverans visas som "Needs attention". Peek kan avisera dig när statusen ändras.

DPD anger ingen plats för sina skanningar, och Peek läser inte in DPD:s beräknade dag eller Predict-fönster. Det utelämnar dina uppgifter, referenser och leveransfoton. Peek visar butiken som bokade leveransen som "From …", så som DPD:s sida namnger den, utom på ett paket som avsändaren lämnade in i en Pickup Shop: kontot som bokade den etiketten skickade det inte (på en returetikett är det butiken paketet går tillbaka till). DPD återanvänder nummer efter några månader, så ett gammalt nummer kan visa ett nyare paket.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar påslagna, kollar Peek upp till var 10:e minut, eller upp till varannan minut (var 5:e när en kontroll öppnar DPD UK:s spårning i en webbläsare) från 6:00 brittisk tid den dag DPD säger att paketet är ute för leverans så länge DPD UK:s egen spårning svarar; annars en gång i timmen. Via spårningstjänster är det en gång i timmen, var 3:e timme efter en tyst dag och upp till var 15:e minut den dag paketet är ute för leverans, på samma villkor. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kollar Peek en gång i timmen, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Dess aviseringar kan omfatta varje skanning, bara viktiga steg (leverans, upphämtning, tull, missade försök och returer) eller bara leveransdagen. Det kan inte ändra leveransen åt dig: använd DPD:s spårningssida eller app.

## Frågor om DPD UK spårning

### Hur lång tid tar DPD UK på sig att leverera?

Det beror på vilken tjänst butiken valde. DPD Next Day siktar på nästa arbetsdag; Kanalöarna, Isle of Man och Scillyöarna tar två dagar som standard.

### Hur spårar jag min DPD UK-förare live?

På leveransdagen skickar DPD:s Predict-sms eller -mejl ditt entimmesfönster, förarens namn, din plats i kön och en livekarta som snävar ner uppskattningen till ett 15-minutersfönster.

### Hur länge håller DPD ett paket hos ett Pickup-ombud eller på en depå?

DPD UK publicerar ingen fast liggtid för Pickup-ombud: spårningssidan visar vilket datum du senast måste hämta paketet. Om DPD inte kan leverera ett paket får de skicka tillbaka det till avsändaren efter minst 5 kalenderdagar.

### Vad är telefonnumret till DPD UK:s kundtjänst?

Ring 0121 275 0500 (måndag till fredag 8:00 till 18:30, lördag 8:00 till 16:00, söndag 9:00 till 15:00, utom helgdagar), använd 24/7-chatten på DPD:s kontaktsida med ditt referensnummer och postnummer, eller ring från DPD-appen för att komma först i kön.

### Är DPD en del av Royal Mail?

Nej. DPD UK drivs av DPDgroup UK Ltd och tillhör Geopost, som är en del av den franska [La Poste](carrier:la-poste)-gruppen.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – paketnummer, avi, entimmesfönster, granne, säker plats, Pickup-ombud, legitimation, missad leverans, var föraren lämnade avin, adressändring, företag (läst 8 november 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, öppettider och förväntad väntetid, chatt, appchatt och samtal från appen först i kön (läst 14 november 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – entimmesfönster, 15-minutersfönster, förarnamn, leveransalternativ, uppgraderingar före 10:30 eller 12:00, eftermiddag, lördag eller söndag (läst 14 november 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – spårningsfält, sista hämtdatum, förseningar, importavgifter, statusformuleringar
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – sms-avsändarnamn, bedrägerivarning, 7726, uppdateringar via WhatsApp eller sms, sajter i länkarna, report@phishing.gov.uk (läst 3 december 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – omdirigering under färd till Pickup-ombud
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – leveransalternativ i appen, paketskåp
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – paket från DPD UK och DPD Local, samtal och chatt i appen
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – kund och mottagare, granne, uppskattningar, reklamationsfrister (läst 8 november 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – klagomålstider, chattider, postadress
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – retur efter 5 kalenderdagar (läst 8 november 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 och 12:00, leveranstider till öar
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – postnummerkontroll för berörda områden
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – faktura från leveransföretaget, hålls cirka 3 veckor (läst 8 november 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – del av La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek läser in: nummer som börjar på 1550 eller 1597, igenkänning, statusformuleringar och deras steg, aviseringar, butikens namn (läst 8 november 2026)
:::
