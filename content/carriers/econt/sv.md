---
title: Spåra Econt: försändelsenummer, statusar och kontor
description: Spåra ett Econt-paket i Bulgarien: var du hittar försändelsenumret, vad Econts engelska statusar betyder, kontor, Econtomat, reklamationer och kontakt.
slug: econt-spara-paket
published: 2026-12-03
updated: 2026-12-25
---

Econt Express är en bulgarisk kurir, grundad 1993, som levererar till din dörr, till sina kontor och till Econtomat-paketboxar. Spåra ett paket via "Track a shipment" på [econt.com](https://www.econt.com/en/services/track-shipment), med länken i Econts mejl eller sms, eller genom att klistra in försändelsenumret i rutan ovan. Numret kommer från Econts avisering eller butikens leveransmejl.

## Econt-spårningsnummer: var du hittar det

Econt kallar det försändelsenummer (shipment number) eller fraktsedelsnummer (waybill number). Econts mejl och sms innehåller en länk som öppnar spårningen; sms är ett tillval som avsändaren betalar för, så inte varje paket får ett. Inget meddelande? Fråga butiken, eller se [var annars du kan hitta ett spårningsnummer](guide:find-tracking-number).

Econt publicerar inget format, men exempelfraktsedelsnumren i XML-integrationsmanualen har 13 siffror, och Peek läser även Econts försändelsenummer som 13 siffror, som det påhittade `1048291057364`.

Tretton siffror passar även andra transportörer, bland annat [DPD France](carrier:dpd-fr), ukrainska [Ukrposhta](carrier:ukrposhta) och rumänska [FAN Courier](carrier:fan-courier), så kontrollera vilken transportör butikens mejl eller sms anger.

## Vad Econts spårningsstatusar betyder

econt.com öppnas på bulgariska, med möjlighet att byta till engelska. Här är Econts skanningsetiketter på engelska, så som Peek läser dem, i den ordning ett paket möter dem.

| Econts status | Vad det betyder för dig |
| --- | --- |
| `Awaiting delivery to Econt` | Avsändaren har [skapat etiketten](guide:tracking-statuses) men inte överlämnat paketet än. |
| `Submitted to courier` | Först i listan: en kurir har hämtat det hos avsändaren. Senare: det är ute för leverans. |
| `Arrival at an office` | Det har nått det Econt-kontor eller logistikcenter som anges bredvid, möjligen ditt utlämningskontor. |
| `Received by line-haul` | Det är på en huvudlinje mellan centraler; platsen visar rutten, stad till stad. |
| `Change delivery terms` | Någon ändrade leveransen, till exempel kontoret. Paketet har inte flyttats. |
| `Shipment forwarding` | Det skickas vidare till en annan plats. |
| `Failed delivery` | Kuriren kunde inte leverera och tog tillbaka det till ett kontor. |
| `Delivered` | Levererat till dig eller uthämtat. |
| `Delivery return` | Det går tillbaka till avsändaren. |
| `Shipment destruction` | Paketet destrueras; Peek visar "Needs attention". Fråga butiken eller Econt. |
| `Return receipt: Delivered` | Det signerade mottagningsbeviset har nått avsändaren; det säger inget nytt om ditt paket. |

`Submitted to courier` är den förvirrande raden: samma ord betyder upphämtning i början och slutleverans i slutet, så läs vad som kom före den. `Failed delivery` anger en orsak inom parentes. En rad med `Change delivery terms` anger vad som ändrades.

På den bulgariska sidan visar sammanfattningen `В офис` när paketet väntar på ett kontor (redo för upphämtning så snart Econt anger vilket kontor som förvarar det) och `Доставена` när det levererats. `Information` är en anteckning utan något steg.

## Econt-leverans, kontor och Econtomat

**Till dörren** levererar Econt inom en stad till adressen senast kl. 18:00 nästa arbetsdag; på andra orter enligt eget schema. Ett mejl eller sms talar om var paketet är och vilket kontor eller vilken kurir som har det. Avsändaren kan boka ett leveransfönster eller lördagsleverans mot avgift.

**Till ett kontor** finns ett paket som skickats för nästa arbetsdag där tidigt på morgonen när kontoret öppnar. Econt tar ut en lagringsavgift per dag när ett paket har väntat i mer än sju dagar.

**Vid en Econtomat**, öppen dygnet runt: välj "Receive a shipment", skanna QR-koden eller ange de två PIN-koderna, betala med kort i Econt-appen om något ska betalas och ta ut paketet ur den öppnade luckan. Econtomat tar paket upp till 61 x 44 x 37 cm.

**Ändra leveransen.** Econt uppger att du kan ändra mottagare, plats och tid för leveransen när som helst: per telefon, via e-postaviseringen eller i din e-Econt-profil. Alternativen omfattar ett annat kontor, en annan adress, ort eller dag, eller att lämna hos en granne.

**Kontrollera varorna.** Econts prislista har tre kostnadsfria alternativ som avsändaren kan lägga till åt dig: Review, Review and Test samt Review, Test and Select.

## Econt-paket försenat, försvunnet eller skadat

Econt anger nästa arbetsdag för orter med ett Econt-kontor, upp till tre arbetsdagar för orter utan kontor och en till två arbetsdagar från en Econtomat, beroende på när paketet skickades. Ingen rörelse på flera dagar? Se [spårning som inte uppdateras](guide:tracking-not-updating), och fråga sedan Econt eller butiken.

**Skadat, saknat eller försvunnet.** Gör en reklamation via "I want to file a claim" på Econts kundtjänstsida och meddela butiken.

## Econts telefonnummer och kundtjänst

Econts kanaler, på dess [kundtjänstsida](https://www.econt.com/en/client-center):

- **Från Bulgarien eller Grekland:** 0 7001 7300, till priset av ett lokalsamtal eller enligt ditt mobilabonnemang.
- **Från andra länder:** +359 88 565 43 21, enligt prislistan i ditt abonnemang.
- **Chatt** med "Ask Ena".
- **Kontor** och deras öppettider via kontorssökaren på samma sida.

## Spåra ett Econt-paket med Peek

[Peek](/) kan inte skilja ett Econt-paket enbart på dess 13 siffror: det testar dem mot andra transportörer, som Ukrposhta, och frågar Econt tillsammans med dem när du lägger till numret på webbplatsen från Bulgarien eller i appen på en telefon vars region är Bulgarien. Från alla andra platser frågar Peek Econt sist, när övriga transportörer och spårningstjänster inte hittat numret. Skriver du numret i rutan på den här sidan frågar Peek Econt först, var du än är. Om ingen känner till det ser du "not found yet · Peek keeps checking": välj "Econt" med "Change". Eller klistra in en econt.com-länk med `/services/track-shipment/`, `/tracking/` eller `/tracking/?num=` och numret, som pekar ut Econt direkt.

Det visar sedan sin egen status, satt utifrån Econts sammanfattning när den avgör statusen, historiken med kontoret för varje kontorsskanning på en karta (ett kontor som Econt anger på bulgariska visas som sin ort där Peek kan placera den), samt leveranstiden. Medan paketet väntar visas namnet på det Econt-kontor som förvarar det. Peek visar ingen förväntad leveransdag eller vikt för Econt-paket. Antal kollin samt avsändar- och orderreferenser utelämnas; mottagarens namn visas för den som lade till paketet som "Recipient", och en delad paketlänk döljer det.

Skanningar behåller de engelska etiketterna ovan; en leverans som Econt kvitterar med ett namn visas som `Delivered: <name>` för den som lade till paketet, och med Peeks egna ord utan namn eller på en delad länk; rader med `Return receipt: …` ändrar ingenting. Tider läses som Sofiatid. Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar det upp till var 10:e minut, eller var 2:a minut från 06:00 Sofiatid den dag Econt skannar paketet som ute för leverans, så länge Econts egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en dag utan nytt och upp till var 15:e minut den dagen); annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Det kan meddela dig vid varje skanning, viktiga steg eller enbart på leveransdagen. Efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nytt i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans.

## Frågor om Econt-spårning

### Kan jag se Econt-spårning på engelska?

I Peek, ja: det visar Econts skanningar med de engelska etiketterna i tabellen ovan. econt.com har också en engelsk version med "Track a shipment".

### Hur lång tid tar leverans med Econt?

I Bulgarien nästa arbetsdag där orten har ett Econt-kontor, upp till tre arbetsdagar där den saknar ett och en till två arbetsdagar från en Econtomat, beroende på när det skickades, säger Econt.

### Hur spårar jag ett Econt-paket med dess fraktsedelsnummer?

Klistra in numret i rutan ovan och välj "Econt" med "Change": Peek kan inte känna igen Econt enbart på siffrorna. Eller skriv in det under "Track a shipment" på econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – "Track a shipment" på den engelska sidan
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bulgarisk sida och etiketter
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – grundat 1993, Bulgarien
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefonnummer och samtalskostnad, Ask Ena, kontor, "I want to file a claim"
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – nästa arbetsdag, leveranstider, tidsfönster, lördag, lagringsavgift, ändringar, aviseringar, kontrollalternativ
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, mått, hur man hämtar ut
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – spårningslänk i aviseringar
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – granne, vidarebefordran, kontorsval
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-siffriga exempelfraktsedelsnummer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek läser
:::
