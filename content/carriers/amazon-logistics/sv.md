---
title: Spåra Amazon Logistics: var du letar och vad du gör
description: Spåra en Amazon Logistics-order i Your Orders: TBA- och UK/DE/FR-nummer, Amazon Map Tracking, Amazon Lockers (3 dagar) och Counters, A-to-z och kundtjänst.
slug: amazon-logistics-spara-paket
published: 2026-10-11
updated: 2026-12-23
---

Amazon Logistics är Amazons eget leveransnätverk för sista milen, som använder Delivery Service Partners och Amazon Flex-förare för att leverera Amazon-beställningar till din dörr. Spåra din Amazon-beställning under Your Orders (via Returns & Orders på webbplatsen eller personikonen i Amazon-appen) och välj Track Package — där aktiveras även Amazon Map Tracking när föraren är 10 stopp bort.

## Spårningsnummer hos Amazon Logistics

På Amazon.co.uk klickar du på Returns & Orders uppe till höger. I Amazon-appen trycker du på personikonen längst ned: Your Orders listar tidigare och kommande leveranser. I en mobilwebbläsare trycker du på personikonen uppe till höger och sedan Track & Manage Your Orders. Välj beställningen och välj Track Package.

När paketet är 10 stopp bort skickar Amazon en push-avisering om du har aktiverat leveransaviseringar. Tryck på den eller välj Track Package för att följa paketet på Amazon Map Tracking i realtid och se när föraren närmar sig.

Det här är formaten som Peek känner igen som Amazon Logistics:

| Format (påhittat) | Vad det är |
| --- | --- |
| `TBA000000000000` | `TBA` och 12 siffror. |
| `TBC000000000000` | `TBC` och 12 siffror. |
| `TBM000000000000` | `TBM` och 12 siffror. |
| `TBAU000000000` | `TBAU` och 9 siffror: ett nummer från Amazon i Australien. |
| `TBR482917364` | `TBR` och 9 siffror: ett nummer från Amazon i Brasilien. |
| `UK0000000000` | En europeisk landskod och 10 siffror (`UK`, `IE`, `FR`, `DE` med flera). |

Två förväxlingsbara format. Ett ordernummer som `000-0000000-0000000` är inget spårningsnummer. Och två andra bokstäver följda av 10 siffror, som `US0000000000`, är inte ett Amazon Logistics-format. Saknar du nummer helt? Se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

## Vad statusarna hos Amazon Logistics betyder

Amazons status är oftast bara en dag. Det här är orden på sidan bakom en länk som du delar från Amazon-appen, och vad Peek visar när du lägger till länken:

| Amazon skriver | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Anländer imorgon`, `Levereras måndag` | Paketet är på väg eller ska snart skickas. Dagen är en uppskattning och kan ändras. | "In transit", eller "Label created" innan det skickas |
| Kommer idag (på engelska `Arriving today`) | Det väntas idag. Först när Peek visar "Out for delivery" har Amazon meddelat att budet har det. | "In transit", sedan "Out for delivery" |
| Levererat idag (på engelska `Delivered today`) | För Amazon är paketet levererat. Har du inte fått det? Se [levererat men inte mottaget](guide:delivered-not-received). | "Delivered" |
| Levererat (`Delivered`), för ett paket till en Locker eller ett utlämningsställe | Det har kommit dit och väntar på dig. Hämta det innan tiden går ut. | "Ready for pickup" |
| Troligen levererat (på engelska `Likely delivered`) | Amazon kan inte längre följa paketet och antar bara att det har kommit fram. Kontakta Amazon om du inte har det. | Det senast kända steget |
| Leveransdatum saknas (på engelska `Delivery date currently unavailable`) | Paketet är försenat och Amazon har inget nytt datum. Kontakta Amazon i stället för att vänta. | "Needs attention" |
| Annullerat (på engelska `Cancelled`) | Paketet går tillbaka till Amazon, till exempel för att det nekades vid dörren. | "Needs attention" |

Amazon skriver oftast på sin webbplats språk: på amazon.de betyder `Ankunft heute` "kommer idag". En delad länk visar inga skanningar eller platser, på sin höjd ett tidsfönster, och slutar fungera några veckor efter leveransen.

## Leverans med Amazon Logistics till Lockers och Counters

I Storbritannien kan du få en Amazon-beställning skickad till en Amazon Locker eller en Amazon Counter i stället för hem till dig.

**Amazon Locker.** Välj en Locker i kassan: sök på postnummer, adress eller landmärke, eller lägg till en under Your Addresses. Amazon skickar sedan en leveransbekräftelse med instruktioner via e-post. Du kan behöva den sexsiffriga koden, en streckkod eller appen Amazon Shopping för att öppna skåpet, så ta med telefonen. Om någon annan ska hämta paketet vidarebefordrar du mejlet till dem. Alla varor kan inte skickas till en Locker: bland annat måste paketet väga under 4,5 kg och mäta mindre än 42 × 35 × 32 cm, och varor med åldersgräns kan inte skickas dit. Du har tre kalenderdagar på dig att hämta. Därefter returnerar Amazon paketet och återbetalar dig automatiskt.

**Amazon Counter.** Counters är bemannade utlämningsställen i partnerbutiker. I kassan väljer du "Find a collect location nearby" för att se Counters och Lockers med deras hämtningstider. Amazon mejlar dig när paketet anländer. Beroende på butiken kan du behöva en hämtningskod, legitimation och/eller underskrift; koden finns även i orderns spårningsinformation. Hämtar du inte i tid återbetalar Amazon dig och returnerar paketet automatiskt.

## Amazon Logistics-paket inte mottaget eller försenat

**Försenat eller saknat.** När en beställning väl har skickats kan du inte avbeställa den, men du kan neka paketet vid leverans eller returnera det när det kommer fram. Vad du gör härnäst: [spårning som inte uppdateras](guide:tracking-not-updating), [missade leveranser](guide:missed-delivery), [levererat men inte mottaget](guide:delivered-not-received) och [returnerat till avsändaren](guide:returned-to-sender).

**Marknadsplatssäljare.** En säljare som själv skickar ordern sköter dess kundtjänst; om annonsen var berättigad till Prime säger Amazon att du i stället ska kontakta Amazons kundtjänst. För att nå en säljare väljer du View Your Item bredvid ordern i Your Orders och sedan Contact Seller. Säljare bör svara inom två arbetsdagar, och deras meddelanden syns i ditt Message Centre. Vill du ha återbetalning och säljaren inte har svarat inom 48 timmar omfattas de flesta marknadsplatsordrar av A-to-z Guarantee, som täcker leverans i tid och varans skick: då gör du anspråk direkt hos Amazon. Vem som skickar respektive ordertyp: [spåra en Amazon-beställning](guide:amazon-orders).

## Amazon Logistics telefonnummer och kundtjänst

Amazons kundtjänst hanterar frågor om dina beställningar. På Amazon.co.uk:

- **Hjälpsidor.** Kundtjänstsidan svarar på vanliga frågor, från att spåra en order till att ersätta en skadad vara.
- **Livechatt.** På kundtjänstsidan väljer du Something else och sedan Contact Us (i appen: I need more help). Skriv "Chat with an associate now".
- **Telefon.** I samma chatt skriver du "Request a phone call", anger ditt nummer och väljer "Call me now": Amazon ringer upp dig. Handläggare tar samtal varje dag från kl. 06.00 till midnatt.
- **Sociala medier.** @AmazonHelp svarar på Facebook, X och Instagram dygnet runt.
- **Vid en Locker.** Det direkta kundtjänstnumret står tryckt på varje Amazon Locker.

> Om ett meddelande nämner ett köp du inte gjort säger Amazon att du inte ska svara eller klicka på någon länk: kontrollera i stället dina beställningar i ditt konto eller appen. Amazon ber inte om betalning via telefon eller e-post och ber dig aldrig köpa ett presentkort. Ring inte nummer som skickats via sms eller e-post eller som hittats i sökresultat. Ditt Message Centre sparar en logg över varje kontakt Amazon haft med dig, och med Amazons självbetjäningsverktyg kan du rapportera allt misstänkt. Mer i [bluff-sms om leveranser](guide:delivery-scam-texts).

## Spårning av Amazon Logistics i Peek

[Peek](/) kan inte spåra ett Amazon Logistics-paket via numret: Amazon visar dess historik och foto endast i ditt konto, och en länk du delar från Amazon-appen ger bara status och beräknad dag. Klistra in ett av de här numren eller en track.amazon-länk så kollar Peek först Amazons offentliga Amazon Shipping-spårning. Om Amazon svarar är det ett [Amazon Shipping](carrier:amazon-shipping)-paket, eller ett köp utanför Amazon som Amazon skickar åt säljaren, och Peek spårar det: "Public tracking is available with Amazon Shipping. Peek will keep this delivery up to date." Om Amazon inte längre lämnar ut dess historik kan det ligga kvar som referens.

Annars säger Peek "Peek can’t follow this number: Amazon shows its tracking only in your Amazon account." och "In Amazon’s app, open the parcel’s tracking, tap Share tracking and pick Peek, or paste the link into Peek.", och erbjuder "Open my Amazon orders", som öppnar orderhistoriken på den webbplats numret pekar mot: amazon.co.uk för `UK`, amazon.ie för `IE`, amazon.com för `TBA`, amazon.ca för `TBC`, amazon.com.mx för `TBM`, amazon.com.au för `TBAU` och amazon.com.br för `TBR`. Om kontrollen inte kan köras trycker du på "Check again". Ett ordernummer ger "That looks like an Amazon order number".

## Frågor om Amazon Logistics

### Hur spårar jag en Amazon Logistics-order med ett TBA- eller UK-nummer?

Öppna Your Orders på den Amazon-webbplats eller app där du beställde och välj Track Package. Amazon Logistics spårar bara ett nummer i ditt konto (eller via en länk delad från Amazons app, som Peek kan följa); om ett `TBA`- eller landskodsnummer svarar i Amazons offentliga spårning är det ett Amazon Shipping-paket från en annan butik och Peek spårar det direkt.

### Vad är Amazon Logistics, och är det samma sak som Amazon?

Amazon Logistics är Amazons eget leveransnätverk för sista milen, som drivs genom Delivery Service Partners och Amazon Flex-förare. För beställningar som skickas av Amazon har du direkt kontakt med Amazons kundtjänst, medan tredjepartssäljare som skickar själva sköter sin egen support.

### Hur länge håller Amazon Lockers och Counters ett paket?

Amazon Lockers håller ett paket i tre kalenderdagar innan Amazon returnerar det och återbetalar dig automatiskt. Amazon Counters returnerar och återbetalar också outhämtade paket automatiskt efter hämtningsfönstret.

### Hur lång tid tar Amazon Logistics, och kan jag se livekarta?

Your Orders visar leveransdagen, och när föraren är 10 stopp bort skickar Amazon en push-avisering (om aktiverad) så att du kan följa paketet live på Amazon Map Tracking.

### Hur kontaktar jag Amazon Logistics kundtjänst eller rapporterar ett bluff-sms?

Använd Amazons kundtjänstsida för livechatt ("Chat with an associate now") eller uppringning ("Request a phone call", dagligen 06.00 till midnatt), eller skriv till @AmazonHelp dygnet runt. Klicka aldrig på länkar i oväntade köp-sms — Amazon ber aldrig om betalning via telefon eller e-post, eller om presentkort.

:::sources
- [About Amazon UK: Who delivers my Amazon package in the UK?](https://www.aboutamazon.co.uk/news/operations/how-your-package-gets-from-amazons-warehouse-to-your-front-door) – Delivery Service Partners, Amazon Flex, andra budfirmor
- [About Amazon EU: Delivery and Logistics](https://www.aboutamazon.eu/what-we-do/delivery-and-logistics) – sista milen från leveransstationer
- [About Amazon UK: How to track an Amazon package](https://www.aboutamazon.co.uk/news/retail/how-to-track-an-amazon-package) – Your Orders, Track Package, kartspårning
- [About Amazon UK: How to use Amazon Locker](https://www.aboutamazon.co.uk/news/operations/how-to-use-amazon-locker) – val av Locker, kod, villkor, tre dagar, återbetalning, telefonnummer på Lockers
- [About Amazon UK: What is an Amazon Counter and how does it work?](https://www.aboutamazon.co.uk/news/retail/how-to-use-amazon-counter) – Counters, hämtningskod, legitimation, varor med åldersgräns
- [About Amazon UK: How to cancel an order on Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-cancel-an-amazon-order) – skickade beställningar, neka leverans
- [About Amazon UK: How to contact a third-party seller on Amazon](https://www.aboutamazon.co.uk/news/small-businesses/how-to-contact-amazon-seller) – Prime-annonser, två arbetsdagar, 48 timmar, A-to-z Guarantee
- [About Amazon UK: How to contact Amazon UK Customer Service](https://www.aboutamazon.co.uk/news/retail/how-to-contact-amazon-uk-customer-service) – hjälpsidor, chatt, uppringning, telefontider, @AmazonHelp
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – falska meddelanden, Message Centre, rapportering
- [About Amazon EU: Amazon's €25 billion commitment to Ireland](https://www.aboutamazon.eu/news/job-creation-and-investment/amazons-25-billion-commitment-to-ireland-creating-jobs-driving-growth-and-building-infrastructure) – irländska leveransstationer, sju dagar i veckan
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek känner igen och kontrollerar
:::
