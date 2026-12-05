---
title: Paack-sporing: ordrenummer, postnummer og tidsrum
description: Spor en Paack-pakke med ordrenummer og postnummer: leveringstidsrum, statusbetydninger, PaackGo Points, Evri PK-numre og sammenlægningen med Colis Privé.
slug: paack-sporing
published: 2026-12-04
updated: 2026-12-04
---

Paack er et last-mile-leveringsfirma for netbutikker. Sammen med Colis Privé, som gradvist overtager Paack-navnet fra januar 2027, er det til stede i Spanien, Portugal, Frankrig, Belgien og Luxembourg. Spor din pakke og tjek forventet leveringsdag og tidsrum ved at indtaste både ordrenummeret (eller stregkoden på etiketten) og leveringspostnummeret på Paacks sporingsside, eller indsæt nummeret i feltet ovenfor og vælg Paack.

## Paack-sporingsnummer: hvor du finder det

Paacks sporingsside beder om ordrenummeret, eller stregkodenummeret på pakkens etiket, sammen med leveringspostnummeret. De fleste af Paacks numre er butikkens egne ordrenumre eller etiketstregkoder, så de har ingen fast form: kig i butikkens ordre- og forsendelsesbeskeder eller på etiketten. Intet nummer? Spørg butikken, eller se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

Uden en fast form kan et ordrenummer ligne et andet fragtfirmas nummer (opdigtede eksempler):

| Ordrenummer | Hvad det ligner |
| --- | --- |
| `123456789AB` | Bogstaver og cifre: intet bestemt fragtfirma. |
| `12345678` | 8 cifre: også Mondial Relays, [Colisweb](carrier:colisweb)s og Heppners form. |
| `123456789012` | 12 cifre: også [FedEx](carrier:fedex), MRW, BRT og andres. |

Hvis butikken siger, at Paack leverer din ordre, er nummeret Paacks, uanset dets form.

Et forkert nummer eller postnummer giver `Order not found. Incorrect order number or postal code.`

## Hvad Paacks sporingsstatusser betyder

Paacks side opsummerer turen i fire trin (ordreoplysninger modtaget, på Paacks distributionscenter, ude til levering, leveret), og historikken tilføjer trinene indimellem. Peek viser hvert trin med sine egne ord:

| I Peek | Hvad det betyder for dig |
| --- | --- |
| `Shipment information received` | Butikken har sendt dine ordreoplysninger til Paack. Paack har ikke pakken endnu. |
| `Shipment collected` | Paacks første scanning af pakken på distributionscentret. |
| `In transit` | Paack har den; den er ikke ude til levering endnu. |
| `Courier assigned` | En kurer er blevet tildelt leveringen. Den kommer tilbage før hvert nyt forsøg. |
| `Out for delivery` | Med kureren i det viste tidsrum. |
| `Delivery attempt failed`, `Delivery issue` | Ikke leveret denne gang: kureren kunne ikke levere, eller dit PaackGo Point var lukket, fuldt eller afviste pakken. |
| `New delivery attempt scheduled` | Paack forsøger igen i det nye viste tidsrum. Når Paack planlægger det i samme øjeblik som det mislykkede forsøg, er det en del af det trin, og Peek viser det ikke separat. |
| `Ready for pickup` | Venter på dit PaackGo Point; Paacks side angiver din sidste dag for afhentning. |
| `Delivered` | Leveret eller afhentet på dit PaackGo Point. |
| `Returning to sender`, `Returned to sender` | På vej tilbage til butikken eller tilbage der: for eksempel ikke afhentet i tide, afvist eller ubetalt på dit PaackGo Point. |
| `Shipment exception` | Et problem med pakken, såsom skade eller bortkomst på dit PaackGo Point: kontakt butikken. |

## Paacks leveringstidsrum og PaackGo Points

**Tidsrummet.** Paacks side viser din forventede leveringsdag og dit tidsrum i leveringsadressens lokale tid. Efter et mislykket forsøg er det viste tidsrum for det nye forsøg.

**PaackGo Points** er Paacks afhentningssteder. Når din pakke er der, viser Paacks side stedets navn og adresse, din sidste dag til at hente den, en afhentningskode og en QR-kode. Hvis du ikke henter den i tide, går den tilbage til butikken.

## Paack-pakke forsinket, ikke leveret eller beskadiget

Du har købt fra butikken, ikke fra Paack, så refunderinger, returneringer og annulleringer går gennem butikken:

- **Forsinket eller sidder fast:** se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating), og spørg derefter butikken.
- **Returneret til butikken eller intet sporingsnummer:** spørg butikken.
- **Bortkommet eller beskadiget:** kontakt butikken.
- **Leveret men ikke der:** spørg husstanden og naboerne, og derefter butikken. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

## Spor en Paack-pakke med Peek

[Peek](/) angiver straks Paack for `PK` og 18 cifre — nummeret på pakker, som Paack leverer for Evri International — og sporer dem uden postnummer. Peek angiver også straks Paack for et etiketnummer på `5340` og 14 cifre mere, eller på `94501369` og 15 cifre mere, som optræder på Paacks pakker. For et SHEIN-pakkenummer — `C` eller `E`, en sekscifret dato (år, måned, dag) og 8 cifre mere — viser "Change" Paack under "Fits this number". Paacks andre numre har ingen egen form, og Peek kan ikke spørge Paack, om det kender et. Ethvert andet nummer med bogstaver får normalt intet fragtfirma ("Peek looks it up when you track"); et nummer med kun cifre kan blive tilbudt et andet fragtfirma med den form. Tryk på "Change" og vælg Paack, eller indsæt et link til Paacks sporingsside med `tracking_number=` fra mydeliveries.paack.app eller paack.co/shipments/tracking.

Udfyld derefter "Delivery postcode". Det er markeret som valgfrit, fordi et `PK`-nummer ikke behøver noget, men Paack viser kun andre ordrer med det, og et postnummer i et link bruges ikke. Et `PK`-nummer uden postnummer spores via Evri International; med et postnummer spørger Peek først Paacks egen side og falder tilbage på Evri International, hvis Paack ikke finder parret eller ikke svarer. Hvis du tidligere har opgivet et postnummer, foreslår Peek det under feltet ("Use …"), både når du tilføjer pakken og i "Change carrier". Paack svarer kun, når begge passer sammen, så et forkert par ligner et ukendt nummer. Postnummeret sendes til Paack og efter behov til sporingstjenester. Peek skriver nummeret med store bogstaver og fjerner mellemrum, punktummer og bindestreger: hvis intet dukker op, så prøv også Paacks side med nummeret nøjagtigt som skrevet.

Du ser status, historik samt forventet dag og tidsrum i leveringsadressens tidszone (De Kanariske Øers tid for postnumre, der begynder med 35 eller 38). Historikkens tidspunkter vises i din tidszone: på peektracker.com og i iPhone- og Android-appsene nævner en linje under historikken zonen ("Times are in your time zone: …"). På et PaackGo Point bør Peek vise dets navn og adresse (endnu ikke set på en rigtig pakke), aldrig afhentningskoden, QR-koden eller fristen: til dem skal du åbne Paacks side. Trin vises med Peeks egne ord; en afhentning på et PaackGo Point vises som "Delivered". Paack angiver intet sted for sine scanninger og nævner intet andet fragtfirma, så Peek følger intet andet. For et `PK`-nummer kommer historikken dog fra Evri Internationals sporing, med dens ordlyd og steder. Butikkens navn udelades, og din adresse vises ikke; dit navn vises under "Recipient" på din egen pakkeside, aldrig på et delt link. Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, kører tjek op til hvert 10. minut, eller hvert 2. minut den dag Paack scanner pakken ude til levering, fra kl. 06.00 lokal tid eller, når Paack angiver et tidsrum, fra en halv time før det åbner, så længe Paacks eller Evris egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Peek kan give dig notifikationer for hver scanning, vigtige trin eller kun leveringsdagen. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering.

## Spørgsmål om Paack-sporing

### Hvordan tjekker jeg mit leveringstidsrum hos Paack?

Indtast dit ordrenummer og leveringspostnummer på Paacks sporingsside (eller tilføj begge i Peek): Paack viser forventet leveringsdag og lokalt tidsrum og opdaterer det, når et nyt forsøg planlægges.

### Hvorfor beder Paack om mit postnummer, og hvorfor står der "Order not found"?

Paack behandler ordrenummeret og leveringspostnummeret som et par — hvis et af dem er forkert eller tilhører en anden adresse, returnerer Paack `Order not found`. Kun numre med `PK` + 18 cifre (fra Evri International) kan spores uden postnummer i Peek.

### Hvad betyder det, når Paack omlægger en levering?

Efter et mislykket hjemmeleveringsforsøg (`Delivery attempt failed`) eller et lukket/fuldt PaackGo Point (`Delivery issue`) planlægger Paack endnu et leveringsforsøg og opdaterer det forventede tidsrum på sin sporingsside.

### Hvordan fungerer afhentning på et PaackGo Point?

Når din pakke når `Ready for pickup`, viser Paacks sporingsside PaackGo Pointets navn og adresse, din sidste afhentningsdag, en afhentningskode og en QR-kode. Pakker, der ligger efter fristen, returneres til butikken.

### Hvad er Paack, og hvordan hænger det sammen med Colis Privé?

Paack er et last-mile-leveringsfirma for e-handel, der slog sig sammen med Colis Privé i sommeren 2026 for at operere under det fælles Paack-brand, som rulles ud gradvist fra januar 2027 i Frankrig, Belgien, Luxembourg, Spanien og Portugal. Indtil da oplyser Colis Privé, at levering og sporing fortsætter som normalt: spor din pakke hos det fragtfirma, som din butik nævner.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. oktober 2026: sammen siden sommeren 2026, ét brand fra januar 2027, fem lande, levering og sporing som normalt
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – ordrenummer eller etiketstregkode med postnummer, ikke-fundet-besked, nummerformer, trin og ordlyd som Peek gemmer, leveringstidsrum, PaackGo Points
:::
