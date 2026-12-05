---
title: Paack-sporing: ordrenummer, postnummer og tidsvinduer
description: Spor en Paack-pakke med ordrenummer og postnummer: leveringsvinduer, statusbetydninger, PaackGo Points, Evri PK-numre og sammenslåingen med Colis Privé.
slug: paack-sporing
published: 2026-12-04
updated: 2026-12-04
---

Paack er et last-mile-leveringsselskap for nettbutikker. Sammen med Colis Privé, som gradvis tar over Paack-navnet fra januar 2027, er det til stede i Spania, Portugal, Frankrike, Belgia og Luxembourg. Spor pakken din og sjekk forventet leveringsdag og tidsvindu ved å skrive inn både ordrenummeret (eller strekkoden på etiketten) og leveringspostnummeret på Paacks sporingsside, eller lim inn nummeret i feltet over og velg Paack.

## Sporingsnummer hos Paack: hvor du finner det

Paacks sporingsside ber om ordrenummeret, eller strekkodenummeret på pakkens etikett, sammen med leveringspostnummeret. De fleste av Paacks numre er butikkens egne ordrenumre eller etikettstrekkoder, så de har ingen fast form: se i butikkens ordre- og sendingsmeldinger eller på etiketten. Mangler du nummeret? Spør butikken, eller se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

Uten fast form kan et ordrenummer ligne på et annet fraktselskaps nummer (oppdiktede eksempler):

| Ordrenummer | Hva det ligner på |
| --- | --- |
| `123456789AB` | Bokstaver og sifre: ikke noe bestemt fraktselskap. |
| `12345678` | 8 sifre: også Mondial Relays, [Colisweb](carrier:colisweb)s og Heppners form. |
| `123456789012` | 12 sifre: også [FedEx](carrier:fedex), MRW, BRT og andres. |

Hvis butikken sier at Paack leverer bestillingen din, er nummeret Paacks, uansett form.

Et feil nummer eller postnummer gir `Order not found. Incorrect order number or postal code.`

## Hva Paacks sporingsstatuser betyr

Paacks side oppsummerer reisen i fire trinn (ordreopplysninger mottatt, ved Paacks distribusjonssenter, ute til levering, levert), og historikken legger til trinnene imellom. Peek viser hvert trinn med sine egne ord:

| I Peek | Hva det betyr for deg |
| --- | --- |
| `Shipment information received` | Butikken har sendt ordreopplysningene dine til Paack. Paack har ikke pakken ennå. |
| `Shipment collected` | Paacks første skanning av pakken, ved distribusjonssenteret. |
| `In transit` | Paack har den; den er ikke ute til levering ennå. |
| `Courier assigned` | En budfører er tildelt for å levere den. Den kommer tilbake før hvert nytt forsøk. |
| `Out for delivery` | Med budet, i det viste tidsvinduet. |
| `Delivery attempt failed`, `Delivery issue` | Ikke levert denne gangen: budet kunne ikke levere, eller ditt PaackGo Point var stengt, fullt eller avviste pakken. |
| `New delivery attempt scheduled` | Paack prøver igjen, i det nye viste tidsvinduet. Når Paack setter opp det nye forsøket i selve øyeblikket for det mislykkede forsøket, er det en del av det trinnet og Peek viser det ikke separat. |
| `Ready for pickup` | Venter på ditt PaackGo Point; Paacks side oppgir siste dag for henting. |
| `Delivered` | Levert, eller hentet på ditt PaackGo Point. |
| `Returning to sender`, `Returned to sender` | På vei tilbake til butikken, eller tilbake der: for eksempel ikke hentet i tide, avvist eller ubetalt på ditt PaackGo Point. |
| `Shipment exception` | Et problem med pakken, for eksempel skade eller tap på ditt PaackGo Point: kontakt butikken. |

## Paacks leveringsvinduer og PaackGo Points

**Tidsvinduet.** Paacks side viser forventet leveringsdag og tidsvindu i lokal tid for leveringsadressen. Etter et mislykket forsøk er det viste tidsvinduet for det nye forsøket.

**PaackGo Points** er Paacks hentesteder. Når pakken din er der, viser Paacks side stedets navn og adresse, din siste dag for henting, en hentekode og en QR-kode. Hvis du ikke henter den i tide, går den tilbake til butikken.

## Paack-pakke forsinket, ikke levert eller skadet

Du kjøpte fra butikken, ikke fra Paack, så refusjoner, returer og avbestillinger går via butikken:

- **Forsinket eller står fast:** se [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating), og spør deretter butikken.
- **Returnert til butikken, eller intet sporingsnummer:** spør butikken.
- **Mistet eller skadet:** kontakt butikken.
- **Levert, men ikke der:** spør husstanden og naboene, og deretter butikken. Mer i [levert, men ikke mottatt](guide:delivered-not-received).

## Spor en Paack-pakke med Peek

[Peek](/) navngir Paack med én gang for `PK` og 18 sifre — nummeret på pakker Paack leverer for Evri International — og sporer disse uten postnummer. Peek navngir også Paack med én gang for et etikettnummer på `5340` og 14 sifre til, eller på `94501369` og 15 sifre til, som dukker opp på Paacks pakker. For et SHEIN-pakkenummer — `C` eller `E`, en sekssifret dato (år, måned, dag) og 8 sifre til — lister "Change" opp Paack under "Fits this number". Paacks andre numre har ingen egen form, og Peek kan ikke spørre Paack om det kjenner et nummer. Ethvert annet nummer med bokstaver får vanligvis intet fraktselskap ("Peek looks it up when you track"); et nummer med bare sifre kan bli tilbudt et annet fraktselskap med den formen. Trykk på "Change" og velg Paack, eller lim inn en lenke til Paacks sporingsside med `tracking_number=` fra mydeliveries.paack.app eller paack.co/shipments/tracking.

Fyll deretter inn "Delivery postcode". Feltet er merket som valgfritt fordi et `PK`-nummer ikke trenger noe, men Paack viser andre bestillinger bare med det, og et postnummer i en lenke brukes ikke. Et `PK`-nummer uten postnummer spores via Evri International; med et postnummer spør Peek Paacks egen side først og faller tilbake på Evri International hvis Paack ikke finner paret eller ikke svarer. Hvis du har oppgitt et postnummer tidligere, foreslår Peek det under feltet ("Use …"), både når du legger til pakken og i "Change carrier". Paack svarer bare når begge stemmer, så et feil par ser ut som et ukjent nummer. Postnummeret sendes til Paack og ved behov til sporingstjenester. Peek skriver nummeret med store bokstaver og fjerner mellomrom, punktum og bindestreker: hvis ingenting dukker opp, prøv også Paacks side med nummeret nøyaktig slik det står skrevet.

Du ser status, historikk samt forventet dag og tidsvindu etter leveringsadressens lokale klokke (Kanariøyenes tid for postnumre som begynner med 35 eller 38). Tidspunktene i historikken vises i din tidssone: på peektracker.com og i iPhone- og Android-appene oppgir en linje under historikken sonen ("Times are in your time zone: …"). På et PaackGo Point skal Peek vise stedets navn og adresse (ennå ikke sett på en ekte pakke), aldri hentekoden, QR-koden eller fristen: for disse åpner du Paacks side. Trinn vises med Peeks egne ord; henting på et PaackGo Point vises som "Delivered". Paack oppgir intet sted for sine skanninger og nevner ingen annen transportør, så Peek følger ingen annen. For et `PK`-nummer kommer imidlertid historikken fra Evri Internationals sporing, med dens ordlyd og steder. Butikkens navn utelates, og adressen din vises ikke; navnet ditt vises under "Recipient" på din egen pakkeside, aldri på en delt lenke. Mens du har pakken åpen, eller på leveringsdagen med varsler på, kjører sjekker opptil hvert 10. minutt, eller hvert 2. minutt den dagen Paack skanner pakken ute til levering, fra kl. 06.00 lokal tid eller, når Paack gir et tidsvindu, fra en halvtime før det åpner, så lenge Paacks eller Evris egen sporing svarer (kun via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Peek kan varsle deg om hver skanning, viktige trinn eller bare leveringsdagen. Etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier") sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering.

## Spørsmål om Paack-sporing

### Hvordan sjekker jeg leveringsvinduet mitt hos Paack?

Skriv inn ordrenummeret og leveringspostnummeret på Paacks sporingsside (eller legg til begge i Peek): Paack viser forventet leveringsdag og lokalt tidsvindu, og oppdaterer det når et nytt forsøk planlegges.

### Hvorfor ber Paack om postnummeret mitt, og hvorfor står det "Order not found"?

Paack behandler ordrenummeret og leveringspostnummeret som et par — hvis ett av dem er feil eller tilhører en annen adresse, returnerer Paack `Order not found`. Kun numre med `PK` + 18 sifre (fra Evri International) kan spores uten postnummer i Peek.

### Hva betyr det når Paack endrer tidspunktet for en levering?

Etter et mislykket hjemmeleveringsforsøk (`Delivery attempt failed`) eller et stengt/fullt PaackGo Point (`Delivery issue`) planlegger Paack et nytt leveringsforsøk og oppdaterer det forventede tidsvinduet på sporingssiden sin.

### Hvordan fungerer henting på et PaackGo Point?

Når pakken din når `Ready for pickup`, viser Paacks sporingsside PaackGo Point-stedets navn og adresse, siste hentedag, en hentekode og en QR-kode. Pakker som blir liggende etter fristen returneres til butikken.

### Hva er Paack, og hvordan henger det sammen med Colis Privé?

Paack er et last-mile-leveringsselskap for netthandel som slo seg sammen med Colis Privé sommeren 2026 for å drive under det felles Paack-navnet som rulles ut gradvis fra januar 2027 i Frankrike, Belgia, Luxembourg, Spania og Portugal. Frem til da sier Colis Privé at levering og sporing fortsetter som vanlig: spor pakken hos transportøren butikken oppgir.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. oktober 2026: sammen siden sommeren 2026, ett merke fra januar 2027, fem land, levering og sporing som vanlig
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – ordrenummer eller etikettstrekkode med postnummer, ikke-funnet-melding, nummerformer, trinn og ordlyd som Peek lagrer, leveringsvindu, PaackGo Points
:::
