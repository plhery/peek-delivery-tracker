---
title: Airmee spårning: AM-nummer, paketskåp, tider och hjälp
description: Spåra Airmee-paket i Sverige och Danmark: AM-nummer och spårningslänkar, statusar, leverans 7 dagar i veckan, iBoxen-skåp i 7 dagar, returer och support.
slug: airmee-sparning
published: 2026-11-28
updated: 2026-11-28
---

Airmee (som drivs av Airmiz AB i Sverige och Airmiz Denmark ApS i Danmark, grundat 2018) är ett svenskt sista milen-företag som kör hemleverans sju dagar i veckan, paketskåp öppna dygnet runt och retursedelsfria returer för e-handlare som Amazon Prime i Norden, Apotea, Adlibris, Acne Studios, Sellpy och Meds. Du kan spåra paketet genom att klistra in ditt spårningsnummer eller din `tracking.airmee.com`-länk i fältet ovan, via spårningslänken i SMS eller mejl från Airmee, eller i Airmee-appen (iOS och Android).

## Airmees spårningsnummer: så ser det ut

Enligt Airmees supportsida behöver du normalt ingen särskild spårningskod på Airmees egen sida — du får en spårningslänk via SMS (och mejl) eller följer allt i Airmee-appen. Har du ett kollinummer, till exempel från Amazon eller e-handlarens orderbekräftelse, känner Peek igen `AM`-formatet automatiskt och kan även följa Airmees övriga koder om du väljer Airmee manuellt (med påhittade tecken):

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `AM482917360` | `AM` och nio siffror: 11-teckensformat för Airmee-försändelser (bland annat Amazon-paket i Sverige). Eftersom GLS Italy använder samma form frågar Peek båda för att bekräfta vem som har paketet. |
| `K7M4P9` | Airmees 6-teckenskod: kan spåras i Peek om du väljer Airmee manuellt eller klistrar in en `tracking.airmee.com`-länk. |
| `ORD482917` | E-handlarens ordernummer (4 till 40 bokstäver och siffror med minst en siffra): fungerar i Peek när du väljer Airmee manuellt eller klistrar in Airmees spårningslänk. |

Mellanslag, bindestreck och gemener spelar ingen roll när du klistrar in numret i Peek. Saknar du nummer? Se [how to find your tracking number](guide:find-tracking-number) (på engelska) och [tracking number formats](guide:tracking-number-formats) (på engelska).

## Vad Airmees spårningsstatusar betyder

Airmees spårningssida översätter sina interna statuskoder till engelska etiketter utifrån om paketet är på väg till dig eller på väg tillbaka som retur. Peek visar exakt samma engelska formuleringar:

| Airmee visar | Vad det innebär för dig | Peek visar |
| --- | --- | --- |
| `Shipment Booked` | E-handlaren har bokat leveransen; Airmee har ännu inte fått in paketet. | "Label created" |
| `Awaiting Handover` | Paketet kom inte in till Airmees lager från e-handlaren som planerat. | "Label created" |
| `In Transit` | Skannat på ett av Airmees lager (lagrets namn anges i raden). | "In transit" |
| `Out for Delivery` | Lastat i budbilen inför utkörningen. | "Out for delivery" |
| `Delivery in progress` | Chauffören är på väg till dig (i Airmee-appen och SMS-länken visas realtidskarta). | "Out for delivery" |
| `Ready for Pickup` | Levererat till paketskåp eller utlämningsställe och klart att hämtas. | "Ready for pickup" |
| `Delivered` | Levererat till din adress eller uthämtat ur skåpet. | "Delivered" |
| `Delivery Attempt Failed` | Chauffören nådde dig inte; ett nytt försök planeras om försök återstår. | "Delivery attempted" |
| `Delivery Delayed` | Driftsförsening (till exempel saknat paket vid lastning); leveransdatumet flyttas. | "Needs attention" |
| `Delivery Cancelled` | Avbokat av e-handlaren eller av Airmee. | "Needs attention" |
| `Pickup Booked` / `Label printed` / `Pickup in Progress` / `Pickup Delayed` | En returhämtning hemifrån är bokad, etiketterad, på väg eller ombokad. | "Label created" |
| `Pickup Attempt Failed` | Chauffören nådde dig inte vid planerad returhämtning. | "Needs attention" |
| `Return Collected` / `Return in progress` / `Return Initiated Due to Packaging Issue` / `In Return Transit` / `Returned` | Paketet returneras (efter misslyckade försök, ej uthämtat skåppaket, emballageskada eller din egen retur) eller har kommit tillbaka till e-handlaren. | "Returned to sender" |

Bokningsändringar — `Delivery Date Updated by Customer`, `Delivery Date Updated by Retailer`, `Return Date Updated by Customer`, `Return Date Updated by Retailer` och `Packaging Issue Reported` (när leveransen ändå fortsätter) — visas i historiken utan att ändra paketets aktuella steg.

## Hemleverans, iBoxen-paketskåp, ändringar och returer

Enligt [Airmees supportsida](https://www.airmee.com/sv/support/) och [Om Airmee](https://www.airmee.com/sv/about/):

- **Leverans sju dagar i veckan:** Airmee levererar **7 dagar i veckan**, både kvällstid, dagtid och med express, för små såväl som skrymmande paket. Först när chauffören är på väg till dig kan du följa bilen i realtid och se en exakt leveranstid i Airmee-appen eller via SMS-länken.
- **Inte hemma & lämna utanför dörr:** Så länge leveransen inte kräver underskrift eller ID-kontroll kan du välja i Airmee-appen eller SMS-länken att chauffören ska lämna paketet utanför din dörr. Krävs signatur eller ID-kontroll kan någon annan ta emot paketet genom att visa **både din och sin egen legitimation** för chauffören. Av säkerhetsskäl går det inte att hämta paket på Airmees terminaler.
- **Ändra leveransuppgifter:** Du kan lägga till **dörrkod, porttelefon, våningsnummer och namn på dörren** samt **ändra leveransdatum fram till kl. 13:30 samma dag som leveransen ska ske** i Airmee-appen eller via SMS-länken (vilka tider som erbjuds beror på e-handlaren). Av säkerhetsskäl kan Airmee **inte ändra din leveransadress eller ditt telefonnummer** — kontakta e-handlaren för det. Se [change a delivery address](guide:change-delivery-address) (på engelska).
- **Paketskåp (iBoxen, 7 dagar):** Skåpen är öppna **24/7**. Du hämtar paketet med **iBoxen-appen** och identifierar dig med **BankID**, med **Bluetooth** och **Platstjänster** tillåtna. Skåpets adress står i Airmee-appen eller SMS-länken, och du kan tillåta någon annan att hämta paketet i iBoxen-appen. Paketet ligger kvar i skåpet i **7 dagar** innan det returneras till e-handlaren — se [uncollected parcels](guide:uncollected-parcel) (på engelska) och [parcel lockers](guide:parcel-lockers) (på engelska). Du kan inte ändra datum, tid eller skåp för en skåpleverans, men Airmee support kan ändra den till hemleverans.
- **Retursedelsfria returer:** Om e-handlaren erbjuder returer med Airmee bokar du returhämtning hemifrån (7 dagar i veckan) i Airmee-appen eller via SMS-länken — det gäller även efter att du hämtat ut ett skåppaket (det går inte att lägga returer i paketskåpet). **Du behöver ingen returetikett:** chauffören har med sig etiketten och sätter den på paketet vid upphämtningen. Missar du hämtningen bokar du en ny i appen eller SMS-länken; vill du ändra bokat upphämtningsdatum kontaktar du Airmee support i chatten. Se [returns tracking](guide:returns-tracking) (på engelska).

## Försenat, misslyckat, skadat eller saknat Airmee-paket

- **Står bara som `Shipment Booked` eller saknar leveranstid:** Airmee har ännu inte fått in varorna från e-handlaren. Du får en avisering så snart Airmee tar emot paketet; fråga e-handlaren om inget hänt efter några dagar. Se [tracking not updating](guide:tracking-not-updating) (på engelska).
- **Försenad leverans (`Delivery Delayed`):** Airmee uppger att du får ett nytt leveransdatum i Airmee-appen eller via SMS-länken inom **1–2 dagar**. Har det gått mer än två dagar sedan senaste uppdateringen ska du kontakta Airmee support.
- **Misslyckad leverans (`Delivery Attempt Failed`):** Stöter chauffören på problem ringer de från ett **010-nummer eller dolt nummer**. Om leveransen inte kan genomföras planeras ett nytt försök nästa möjliga dag. Se [missed delivery](guide:missed-delivery) (på engelska).
- **Går inte att öppna paketskåpet:** Kontrollera att du tillåtit Bluetooth och Platstjänster för iBoxen-appen; fungerar det fortfarande inte, kontakta Airmee support.
- **Skadat eller saknat paket:** Vid skadat paket har varje e-handlare sin egen reklamationsrutin — kontakta e-handlaren där du beställde. Saknas ett paket som står som levererat, kontrollera utanför dörren och med grannar och kontakta sedan Airmee support och e-handlaren. Vid olöst konsumenttvist med ett företag i Sverige kan du vända dig till [Allmänna reklamationsnämnden (ARN)](https://www.arn.se/) (opartisk prövning med rekommendation; anmälningsavgift 150 kr, återbetalas ej). Se [damaged parcel](guide:damaged-parcel), [delivered not received](guide:delivered-not-received) och [lost parcel](guide:lost-parcel) (alla på engelska).

## Kontakt och kundservice hos Airmee

Enligt uppgifter lästa 28 november 2026 på Airmees sidor för [support](https://www.airmee.com/sv/support/), [handlare](https://www.airmee.com/sv/for-retailers/) och [integritetspolicy](https://www.airmee.com/en/privacy-policy/):

- **Livechatt & support:** Direkt i **Airmee-appen** (iOS och Android) eller via spårningslänken i SMS:et. På sidan för handlare anger Airmee kundtjänst via chatt, mejl och telefon **7 dagar i veckan**.
- **E-post:** `help@airmee.com` (anges i Airmees integritetspolicy).
- **Hjälpsidor:** [airmee.com/sv/support/](https://www.airmee.com/sv/support/) (engelska: [airmee.com/en/support/](https://www.airmee.com/en/support/)).
- **Webbspårning:** [tracking.airmee.com/#/shipment-search](https://tracking.airmee.com/#/shipment-search).
- **Företagsadresser:** Airmiz AB, Västmannagatan 4, 111 24 Stockholm; Airmiz Denmark ApS, c/o Lundgrens, Tuborg Boulevard 12, 4., DK-2900 Hellerup, Danmark (CVR 42786780).

För att ändra leveransadress, uppdatera telefonnummer eller reklamera en skadad vara kontaktar du alltid e-handlaren direkt.

## Spåra ett Airmee-paket med Peek

- **Ett `AM`-nummer:** Klistra in ditt 11-teckensnummer (till exempel `AM482917360`, påhittat) i [Peek](/). Eftersom GLS Italy delar samma format visar Peek "Checking tracking services…" och frågar båda transportörerna — med Airmee först när ditt land är Sverige eller Danmark. När Airmee känner till försändelsen bekräftar Peek "Airmee has this parcel." Om ingen av dem hittar numret ännu trycker du på "Change" och väljer Airmee under "Fits this number" (eller använder "Change carrier" senare).
- **En Airmee-spårningslänk:** En länk till `tracking.airmee.com/#/shipment-track/…` väljer Airmee direkt oavsett kodformat.
- **En 6-teckenskod eller ett ordernummer:** Peek känner inte igen korta koder eller e-handlarens ordernummer på enbart formatet. Klistra ändå in numret (Peek följer över 5 500 transportörer), tryck på "Change" (eller "Change carrier" senare) och sök efter Airmee (även `Airmee AB` eller `Airmiz AB` hittar den). För Airmee godtar Peek 4 till 40 bokstäver och siffror med minst en siffra.

Peeks gränssnitt är på engelska.

Peek läser Airmees publika spårnings-API direkt och visar steget ("Label created", "In transit", "Out for delivery", "Ready for pickup", "Delivered", "Delivery attempted", "Needs attention", "Returned to sender"), varje händelse med exakt tidsstämpel (omräknad till din enhets tidszon) och lagernamn, e-handlarens namn som avsändare (för utgående leveranser), mottagarland samt leveransfönstret medan leveransen pågår. Upprepade `Delivery in progress`-positioner från budbilen slås ihop till ett steg. Peek utelämnar ort, postnummer, bilens GPS-position, portkoder, antal leveransförsök, vikt, mottagarnamn och leveransbevis — tryck på "Open the Airmee website" (eller öppna SMS-länken/Airmee-appen) för realtidskarta, exakt nedräkning, dörrkod och skåpadress.

Medan Airmee ännu inte har någon post för ditt nummer visar Peek "Waiting for Airmee" och fortsätter fråga; efter två dagar utan träff visas "Check the tracking number". På leveransdagen från kl. 06:00 svensk tid kollar Peek upp till varannan minut när paketet är ute för leverans och öppet eller har aviseringar på, så länge Airmees egen spårning svarar (var tionde minut fram till 30 minuter innan leveransfönstret öppnar). I övrigt kollar Peek upp till var tionde minut medan paketet är öppet eller väntas idag med aviseringar på, och annars varje timme. Efter två dagar utan nytt (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". Enbart via spårningstjänster kontrollerar Peek varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen. När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Går ett paket på "Label created" eller "In transit" fyra dagar utan ny skanning flaggar Peek datumet, till exempel "No tracking update since Mon 12 Oct", och visar efter "Label created" även "Parcels often go quiet on long flights, at customs or over a weekend." med länken "Get help from Airmee". Efter mer än tre veckor utan uppdatering ändras den texten till "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."

Du kan välja aviseringar för "Every scan", "Important steps" eller "Delivery only". Peek bevakar endast spårningsstatus och kan inte boka om leveransen eller kontakta Airmee åt dig.

## Vanliga frågor om Airmee-spårning

### Hur spårar jag mitt Airmee-paket?

Öppna spårningslänken i SMS:et eller mejlet från Airmee, använd Airmee-appen (iOS/Android), sök på [tracking.airmee.com](https://tracking.airmee.com/#/shipment-search), eller klistra in ditt `AM`-nummer eller din spårningslänk i Peek ovan.

### Vilka dagar levererar Airmee?

Airmee levererar **7 dagar i veckan** — kvällstid, dagtid och med express beroende på vad e-handlaren erbjuder. När chauffören är på väg ser du exakt leveranstid och bilens position i Airmee-appen eller via SMS-länken.

### Hur länge ligger ett Airmee-paket i paketskåpet?

**7 dagar.** Skåpen är öppna dygnet runt och öppnas med iBoxen-appen, BankID, Bluetooth och Platstjänster. Hämtas inte paketet inom 7 dagar skickas det tillbaka till e-handlaren.

### Kan jag ändra leveransdatum eller leveransadress hos Airmee?

Du kan ändra datum för hemleverans fram till **kl. 13:30 samma dag som leveransen ska ske** i Airmee-appen eller via SMS-länken. Airmee kan inte ändra leveransadress eller telefonnummer av säkerhetsskäl — kontakta e-handlaren för det.

### Hur returnerar jag ett Airmee-paket utan returetikett?

Boka returhämtning i Airmee-appen eller via SMS-länken (om e-handlaren erbjuder Airmee-returer). Du behöver ingen egen returetikett — chauffören tar med sig etiketten och sätter den på paketet när det hämtas hemma hos dig.

:::sources
- [Airmee: Startsida (SV)](https://www.airmee.com/sv/) – hemleverans 7 dagar i veckan, paketskåp 24/7, retursedelsfria returer och Airmee-appen
- [Airmee: Om oss (SV)](https://www.airmee.com/sv/about/) – grundat 2018 av Julian Lee och Adrian Prelipcean, nordiska e-handelsleveranser, livechatt i appen
- [Airmee: Support (SV)](https://www.airmee.com/sv/support/) – 7 dagars liggtid i skåp, iBoxen/BankID/Bluetooth/Platstjänster, kl. 13:30-gräns för datumändring, samtal från 010/dolt nummer, nytt leveransdatum inom 1–2 dagar, ingen terminalhämtning, legitimation för ombud, inga adress-/telefonändringar, retursedelsfria returer och skaderutin
- [Airmee: För handlare (SV)](https://www.airmee.com/sv/for-retailers/) – partnerexempel (Amazon Prime sedan 2021, Acne Studios, Apotea, Adlibris, Sellpy, Meds), kundtjänst via chatt, mejl och telefon 7 dagar i veckan
- [Airmee: Ladda ner app (SV)](https://www.airmee.com/sv/download-app/) – iOS- och Android-app
- [Airmee: Privacy Policy (EN)](https://www.airmee.com/en/privacy-policy/) – `help@airmee.com`, Airmiz AB (Västmannagatan 4, 111 24 Stockholm) och Airmiz Denmark ApS (Tuborg Boulevard 12, 4., DK-2900 Hellerup, CVR 42786780)
- [Allmänna reklamationsnämnden (ARN)](https://www.arn.se/) – myndighet som opartiskt prövar konsumenttvister och lämnar rekommendation, anmälningsavgift 150 kr (återbetalas inte)
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `AM` + 9-siffrorsformat delat med GLS Italy, landsprioritet för Sverige/Danmark, 4–40 tecken vid manuellt val, `tracking.airmee.com`-länkregel, exakta engelska statusetiketter, leveransfönster och bortfiltrerade fält
:::
