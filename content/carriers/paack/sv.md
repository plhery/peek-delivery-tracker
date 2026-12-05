---
title: Spåra Paack-paket: ordernummer, postnummer och tidsfönster
description: Spåra ett Paack-paket med ordernummer och postnummer: leveransfönster, statusbetydelser, PaackGo Points, Evri PK-nummer och samgåendet med Colis Privé.
slug: paack-spara-paket
published: 2026-12-04
updated: 2026-12-04
---

Paack är en last-mile-transportör för nätbutiker. Tillsammans med Colis Privé, som gradvis antar varumärket Paack från januari 2027, finns företaget i Spanien, Portugal, Frankrike, Belgien och Luxemburg. Spåra ditt paket och se förväntad leveransdag och tidsfönster genom att ange både ordernumret (eller etikettens streckkod) och leveranspostnumret på Paacks spårningssida, eller klistra in numret i fältet ovan och välj Paack.

## Spårningsnummer hos Paack: var du hittar det

Paacks spårningssida frågar efter ordernumret, eller streckkodsnumret på paketets etikett, tillsammans med leveranspostnumret. De flesta av Paacks nummer är butikens egna ordernummer eller etikettstreckkoder, så de har inget fast format: leta i butikens order- och leveransmeddelanden eller på etiketten. Saknar du nummer? Fråga butiken eller se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

Utan fast format kan ett ordernummer se ut som en annan transportörs nummer (påhittade exempel):

| Ordernummer | Vad det liknar |
| --- | --- |
| `123456789AB` | Bokstäver och siffror: ingen särskild transportör. |
| `12345678` | 8 siffror: även Mondial Relays, [Colisweb](carrier:colisweb)s och Heppners format. |
| `123456789012` | 12 siffror: även [FedEx](carrier:fedex), MRW, BRT och andras format. |

Om butiken säger att Paack levererar din beställning tillhör numret Paack, oavsett format.

Ett felaktigt nummer eller postnummer ger `Order not found. Incorrect order number or postal code.`

## Vad Paacks spårningsstatusar betyder

Paacks sida sammanfattar resan i fyra steg (orderuppgifter mottagna, på Paacks distributionscenter, ute för leverans, levererat), och historiken lägger till stegen däremellan. Peek visar varje steg med sina egna ord:

| I Peek | Vad det betyder för dig |
| --- | --- |
| `Shipment information received` | Butiken har skickat dina orderuppgifter till Paack. Paack har inte paketet än. |
| `Shipment collected` | Paacks första skanning av paketet, på distributionscentret. |
| `In transit` | Paack har det; det är inte ute för leverans ännu. |
| `Courier assigned` | En kurir har tilldelats för att leverera det. Steget kommer tillbaka före varje nytt försök. |
| `Out for delivery` | Med kuriren, under det visade tidsfönstret. |
| `Delivery attempt failed`, `Delivery issue` | Inte levererat den här gången: kuriren kunde inte leverera, eller så var din PaackGo Point stängd, full eller nekade paketet. |
| `New delivery attempt scheduled` | Paack försöker igen under det nya visade tidsfönstret. När Paack bokar det i samma ögonblick som det misslyckade försöket ingår det i det steget och Peek visar det inte separat. |
| `Ready for pickup` | Väntar på din PaackGo Point; Paacks sida anger sista dag för upphämtning. |
| `Delivered` | Levererat, eller hämtat på din PaackGo Point. |
| `Returning to sender`, `Returned to sender` | På väg tillbaka till butiken, eller tillbaka där: till exempel inte hämtat i tid, nekat eller obetalt på din PaackGo Point. |
| `Shipment exception` | Ett problem med paketet, som skada eller förlust på din PaackGo Point: kontakta butiken. |

## Paacks leveransfönster och PaackGo Points

**Tidsfönstret.** Paacks sida visar förväntad leveransdag och tidsfönster i lokal tid för leveransadressen. Efter ett misslyckat försök är det visade tidsfönstret det för det nya försöket.

**PaackGo Points** är Paacks ombud. När paketet väl är där visar Paacks sida ombudets namn och adress, din sista dag att hämta det, en hämtningskod och en QR-kod. Hämtar du det inte i tid går det tillbaka till butiken.

## Paack-paket försenat, ej levererat eller skadat

Du har handlat från butiken, inte från Paack, så återbetalningar, returer och avbokningar går via butiken:

- **Försenat eller fastnat:** se [varför spårningen slutar uppdateras](guide:tracking-not-updating) och fråga sedan butiken.
- **Returnerat till butiken eller inget spårningsnummer:** fråga butiken.
- **Försvunnet eller skadat:** kontakta butiken.
- **Levererat men saknas:** fråga hushållet och grannarna, sedan butiken. Mer i [levererat men inte mottaget](guide:delivered-not-received).

## Spåra ett Paack-paket med Peek

[Peek](/) anger Paack direkt för `PK` och 18 siffror — numret på paket som Paack levererar för Evri International — och spårar dem utan postnummer. Peek anger också Paack direkt för ett etikettnummer med `5340` och ytterligare 14 siffror, eller med `94501369` och ytterligare 15 siffror, som förekommer på Paacks paket. För ett SHEIN-paketnummer — `C` eller `E`, ett sexsiffrigt datum (år, månad, dag) och 8 siffror till — listar "Change" Paack under "Fits this number". Paacks övriga nummer har inget eget format och Peek kan inte fråga Paack om det känner till ett nummer. Alla andra nummer med bokstäver får vanligtvis ingen transportör ("Peek looks it up when you track"); ett nummer med enbart siffror kan erbjudas en annan transportör med det formatet. Tryck på "Change" och välj Paack, eller klistra in en länk till Paacks spårningssida med `tracking_number=` från mydeliveries.paack.app eller paack.co/shipments/tracking.

Fyll sedan i "Delivery postcode". Fältet är markerat som valfritt eftersom ett `PK`-nummer inte behöver något, men Paack visar andra beställningar endast med postnummer, och ett postnummer inuti en länk används inte. Ett `PK`-nummer utan postnummer spåras via Evri International; med postnummer frågar Peek först Paacks egen sida och faller tillbaka på Evri International om Paack inte hittar paret eller inte svarar. Om du har angett ett postnummer tidigare föreslår Peek det under fältet ("Use …"), både när du lägger till paketet och under "Change carrier". Paack svarar bara när båda stämmer överens, så ett felaktigt par ser ut som ett okänt nummer. Postnumret skickas till Paack och vid behov till spårningstjänster. Peek skriver numret med versaler och tar bort mellanslag, punkter och bindestreck: dyker inget upp, prova även Paacks sida med numret exakt som det är skrivet.

Du ser status, historik samt förväntad dag och tidsfönster i leveransadressens lokala tid (Kanarieöarnas tid för postnummer som börjar med 35 eller 38). Historikens tider visas i din tidszon: på peektracker.com och i iPhone- och Android-apparna namnger en rad under den tidszonen ("Times are in your time zone: …"). På en PaackGo Point ska Peek visa dess namn och adress (ännu inte sett på ett verkligt paket), men aldrig hämtningskod, QR-kod eller sista hämtningsdag: för dessa öppnar du Paacks sida. Stegen visas med Peeks egna ord; upphämtning på en PaackGo Point visas som "Delivered". Paack anger ingen plats för sina skanningar och nämner ingen annan transportör, så Peek följer ingen annan. För ett `PK`-nummer kommer historiken dock från Evri Internationals spårning, med dess formuleringar och platser. Butikens namn utelämnas och din adress visas inte; ditt namn visas under "Recipient" på din egen paketsida, aldrig på en delad länk. Medan du har paketet öppet, eller på leveransdagen med aviseringar på, körs kontroller upp till var 10:e minut, eller varannan minut den dag Paack skannar paketet som ute för leverans, från kl. 06.00 lokal tid eller, när Paack anger ett tidsfönster, från en halvtimme innan det öppnar, så länge Paacks eller Evris egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars en gång i timmen. Peek kan avisera dig för varje skanning, viktiga steg eller endast leveransdagen. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans.

## Frågor om Paack-spårning

### Hur kontrollerar jag mitt leveransfönster hos Paack?

Ange ditt ordernummer och leveranspostnummer på Paacks spårningssida (eller lägg till båda i Peek): Paack visar förväntad leveransdag och lokalt tidsfönster, och uppdaterar det när ett nytt försök planeras.

### Varför frågar Paack efter mitt postnummer och varför står det "Order not found"?

Paack behandlar ordernumret och leveranspostnumret som ett par — om något av dem är fel eller hör till en annan adress returnerar Paack `Order not found`. Endast nummer med `PK` + 18 siffror (från Evri International) kan spåras utan postnummer i Peek.

### Vad betyder det när Paack bokar om en leverans?

Efter ett misslyckat hemleveransförsök (`Delivery attempt failed`) eller en stängd/full PaackGo Point (`Delivery issue`) planerar Paack ett nytt leveransförsök och uppdaterar det förväntade tidsfönstret på sin spårningssida.

### Hur fungerar upphämtning på en PaackGo Point?

När paketet har nått `Ready for pickup` visar Paacks spårningssida PaackGo Point-ombudets namn och adress, din sista hämtningsdag, en hämtningskod och en QR-kod. Paket som lämnas kvar efter tidsfristen returneras till butiken.

### Vad är Paack och hur hör det ihop med Colis Privé?

Paack är en last-mile-transportör för e-handel som gick samman med Colis Privé sommaren 2026 för att drivas under det gemensamma varumärket Paack, som rullas ut gradvis från januari 2027 i Frankrike, Belgien, Luxemburg, Spanien och Portugal. Fram till dess uppger Colis Privé att leverans och spårning fortsätter som vanligt: spåra ditt paket hos den transportör som butiken anger.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16 oktober 2026: tillsammans sedan sommaren 2026, ett varumärke från januari 2027, fem länder, leverans och spårning som vanligt
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – ordernummer eller etikettstreckkod med postnummer, ej hittat-meddelande, nummerformat, steg och formuleringar som Peek sparar, leveransfönster, PaackGo Points
:::
