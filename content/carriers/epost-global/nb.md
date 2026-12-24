---
title: ePost Global sporing: EPG-numre og hvem som leverer
description: Spor en ePost Global-pakke (PPX Track / RRD): EPG-format på 10–15 sifre, «Data Received», «In transit to»-overleveringer, EU-toll og hvem som leverer.
slug: epost-global-sporing
published: 2026-11-29
updated: 2026-12-25
---

Spor en ePost Global-pakke (også kjent som PPX Track, RR Donnelley eller RRD International Logistics) ved å lime inn `EPG`-nummeret (`EPG` etterfulgt av 10 til 15 sifre) i feltet over eller på epgtrack.com. I historikkene som Peeks kode inneholder, skanner et av selskapets amerikanske behandlingssentre pakken inn, og deretter overleverer ePost Global den til en lokal post- eller budpartner som navngis på linjen `In transit to … tracking #: …` – når Peek kjenner denne partneren, følger den overleveringen automatisk.

## ePost Global-sporingsnummer: hvordan det ser ut

Peek kjenner én form for ePost Global: EPG og 10 til 15 sifre. Med oppdiktede sifre:

| Nummer (oppdiktet) | Hva det er |
| --- | --- |
| `EPG482910573649182` | EPG og 15 sifre: et ePost Global-nummer. |
| `EPG4829105736` | EPG og 10 sifre: også ePost Globals, det korteste Peek godtar. |
| `EPG482910573` | Bare ni sifre: ikke ePost Globals form. Tre bokstaver og ni sifre passer til [Purolator](carrier:purolator) og andre transportører, blant dem TNT Australia, så Peek spør Purolator og TNT Australia hvilken av dem som kjenner nummeret. Hvis du velger ePost Global for det, sier Peek at den «doesn’t issue numbers like this one». Sjekk om et siffer mangler. |
| `EPG4829105736491827` | 16 sifre, ett for mye: Peek gjenkjenner ingen transportør. Sjekk om det er et siffer for mye. |
| `LZ482910576US` | To bokstaver, ni sifre og US: et amerikansk postsporingsnummer. Peek navngir [USPS](carrier:usps) for de fleste som begynner med C, E, L eller R. For å se ePost Globals egne linjer også, legg til EPG-nummeret. |

Mellomrom, bindestreker og små bokstaver spiller ingen rolle når du limer inn et nummer i Peek.

**Hvor du finner det.** I butikkens forsendelses-e-post eller på bestillingssiden din. Hvis du ikke finner det, se [hvordan finne sporingsnummeret ditt](guide:find-tracking-number) og [formater for sporingsnumre](guide:tracking-number-formats).

## Sporingsstatuser hos ePost Global forklart

ePost Globals sporing lister opp hver linje med klokkeslett, ordlyd og som regel et sted. Selskapets egne linjer, i rekkefølgen en pakke møter dem:

| ePost Global sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Data Received` | Butikken har sendt pakkens opplysninger til ePost Global. ePost Global har ikke pakken ennå. | «Label created» |
| `Shipment in Transit to the ePost Global Processing Center` | Lagt til ett minutt etter opplysningene, hver gang: en del av etiketten, ikke et tegn på at pakken beveger seg. | «Label created» |
| `Parcel Received and Processing` | Et av ePost Globals behandlingssentre har pakken. Linjen oppgir senterets by og delstat. | «Received by carrier» |
| `Parcel Shipped` | Pakken har forlatt behandlingssenteret. | «In transit» |
| `In transit to … tracking #: …` | Overlevert til partneren som frakter den videre, ett minutt etter utsendelse. Linjen navngir partnerens tjeneste og oppgir partnerens eget nummer for pakken. Det kan også stå `In transit via …` eller `tracking#:`. | «In transit» |
| `In transit` | Den samme overleveringen, uten tjenestenavnet eller nummeret. | «In transit» |

**Partnerens linjer.** Etter overleveringen videresender ePost Globals sporing partnerens egne linjer. De linjene Peeks kode kjenner:

| Etter overleveringen | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partneren OSM Worldwide har pakkens opplysninger. | ingen endring |
| `Arrived at OSM facility`, `Departed OSM facility` | På et anlegg hos OSM Worldwide, deretter på vei ut derfra. | «In transit» |
| `Package accepted at courier partner`, `Package processed by courier partner` | OSM Worldwides egen leveringspartner har pakken. | «In transit» |
| `Parcel has arrived at export distribution warehouse` | Partneren [ECMS Express](carrier:ecms-express) har pakken på sitt eksportlager. | «In transit» |
| `Customer Information Manifested` | DAI Post, partneren for New Zealand, har pakkens opplysninger. | ingen endring |
| `Checked in at origin hub` | På DAI Posts knutepunkt i USA. | «In transit» |
| `Airline Delay` | Flyet er forsinket: en forsinkelse, ikke et problem med pakken. | «In transit» |
| `Collected from the airline for processing` | Hentet fra flyet, i mottakerlandet. | «In transit» |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL, via Spring, har pakken og har registrert den for transport. | «In transit» |
| `The item is tied to a MAWB and ready for shipment` | PostNL, via Spring, har lagt den til en flyforsendelse. | «In transit» |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Postes meldinger for en pakke PostNL frakter til Frankrike: den er fortsatt på vei dit. | «In transit» |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS' europeiske nettverk: pakken har forlatt knutepunktet sitt, deretter nådd et pakkesenter i landet ditt. | «In transit» |
| `The parcel is expected to be delivered during the day.` | GLS' europeiske nettverk: pakken er ute med sjåføren i dag. | «Out for delivery» |
| `The parcel has been delivered.` | GLS' europeiske nettverk: levert. | «Delivered» |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | For en pakke som [Royal Mail](carrier:royal-mail) leverer, dets partner i Storbritannia: på vei til Storbritannia, på et depot, før og etter toll, og deretter videre til leveringskontoret. | «In transit» |
| `Arrived in customs` | Den samme partneren: hos britisk toll, i samme minutt som depotet skanner pakken inn. | «At customs» |
| `Ready for Collection` | Den samme partneren: pakken venter på deg på et hentested. | «Ready for pickup» |

En partners mottak etter `Parcel Shipped` teller som underveis, ikke som en ny start. Peek tolker andre partnerlinjer, som en levering, ut fra ordlyden med reglene som gjelder for alle transportører. En linje den ikke kjenner vises slik den er skrevet og teller som «In transit», med mindre pakken allerede er ute til levering eller lenger fremme: da forblir statusen som den var.

## Hvem som leverer ePost Global-pakker

ePost Global opplyser at selskapets samarbeid med post- og sluttleveringstransportører strekker seg over seks kontinenter. I historikkene Peeks kode inneholder, omfatter partnerne OSM Worldwide, DAI Post for New Zealand, ECMS Express, GLS' europeiske nettverk, Royal Mail i Storbritannia og [PostNL](carrier:postnl) via Spring, der [La Poste](carrier:la-poste) tar over i Frankrike etter PostNL. Når ePost Global ikke navngir noen partner men oppgir et postsporingsnummer (to bokstaver, ni sifre, to bokstaver), spør Peek posten i mottakerlandet, som [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) eller [Australia Post](carrier:australia-post): se nedenfor.

**Leveringsforsøk og henting.** Antall forsøk og hvor pakken venter etter et mislykket forsøk følger partnerens regler: spør partneren med nummeret dens. Se [mislykket levering](guide:missed-delivery) og [uavhentede pakker](guide:uncollected-parcel).

**Toll i EU.** Varer kjøpt på nett fra land utenfor EU har en tollavgift på 3 € per varetype på pakker med verdi opptil 150 €, siden 1. juli 2026, og et EU-håndteringsgebyr på 2 € per varetype uansett verdi, siden 1. november 2026. En varetype er varene som deler tollklassifisering, beskrivelse og – der det kreves – opprinnelse. I EUs MVA-område påløper også importmoms, med mindre den ble betalt ved kjøpet gjennom IOSS. ePost Global opplyser at både DDP- og DDU-forsendelser er underlagt både tollavgiften og gebyret: med DDP betaler avsenderen avgiftene før pakken kommer frem, slik at du ikke betaler noe ved levering; med DDU betaler du dem ved levering. Tyskland godtar ikke lenger DDU-forsendelser, og ePost slo av DDU-ruting dit 26. oktober. Andre steder avhenger det du betaler av landet ditt. Se [pakker holdt i tollen](guide:customs).

## ePost Global-pakke oppdateres ikke, tapt eller returnert

**Ingenting ennå.** Når ePost Globals sporing ikke har noen oppdatering for nummeret, viser Peek «Waiting for ePost Global» og fortsetter å sjekke. Sjekk nummeret: EPG og 10 til 15 sifre. Hvis ePost Global fortsatt ikke kjenner nummeret etter to dager og ingen sporingstjeneste finner det heller, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. Hvis ingenting dukker opp etter noen dager, spør butikken om pakken faktisk ble sendt.

**Ingenting nytt etter overleveringen.** Partneren har pakken, og dens egen sporing kan ligge foran ePost Globals. Peek følger pakken der når den kan (se nedenfor). Ellers finner du partnerens navn og nummer i overleveringslinjen.

**Ingen oppdatering på flere dager.** Etter fire dager uten ny linje merker Peek pakken med dagen for den siste linjen («No tracking update since Mon 12 Oct»), opplyser at pakker ofte blir stille på lange flyvninger, i tollen eller i en helg (etter tre uker uten noe nytt ber den deg i stedet spørre selgeren), og legger til lenken «Get help from ePost Global», eller partnerens egen så snart Peek følger pakken hos en partner hvis hjelpeside den kjenner. En sending som fortsatt står på «Label created», får verken merknaden eller lenken: Peek skriver «The sender hasn’t handed it to ePost Global yet.» Se [hvorfor sporingen slutter å oppdateres](guide:tracking-not-updating).

**Levert, men ingenting kom.** Spør partneren, deretter butikken. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller returnert.** Be butikken eller markedsplassen om refusjon eller en ny pakke. Se [tapte pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## Kundeservice og kontakt hos ePost Global

På epostglobalshipping.com oppgir ePost Global et gratisnummer, +1 866-784-8444, og et lokalnummer, +1 310-784-8485, uten åpningstider og uten support-e-post. Den nettbaserte assistenten, ePost Assist, ligger på epostassist.epgtrack.com, og kontakt-support-siden har et kontaktskjema. For en pakke som har stoppet opp, lenker Peek til ePost Globals kontakt-support-side som «Get help from ePost Global».

For en bestilling fra en butikk bør du spørre butikken først: det er den som bestilte leveringen. Når en partner har pakken, spør partneren om selve leveringen.

## Spor en ePost Global-pakke med Peek

[Peek](/) navngir ePost Global med én gang fra EPG og 10 til 15 sifre («Detected carrier»), og spør ePost Globals sporing med dette nummeret alene: verken postnummer eller konto trengs. En sporingslenke fra ePost Globals sporing eller fra PPX Track fungerer også: Peek henter nummeret fra den, det første dersom lenken inneholder flere. Hvis alt du har er partnerens nummer, lim det inn likevel: Peek følger mer enn 5 500 transportører.

Peek viser statusen, hver linje med stedet sitt, mottakerlandet og partneren med nummeret sitt når ePost Global oppgir dem. Den utelater sporingens fremdriftslinje, postnumre og luftfraktbrevnumre. ePost Globals sporing oppgir ingen forventet leveringsdato, vekt eller leveringsbevis, så Peek viser ingen av delene. Lenken på pakkesiden, «Open the ePost Global website», åpner nummeret på ePost Globals sporing.

Sporingen skriver ut klokkeslett uten tidssone. Peek leser `Parcel Received and Processing` og `Parcel Shipped` etter klokken i senterets delstat, når hele delstaten har én tidssone, GLS' linjer etter sentraleuropeisk tid og Royal Mails etter britisk tid, og øvrige linjer etter klokken på stedet deres eller etappen pakken var på. Alle klokkeslett vises i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med «Times are in your time zone:» og navnet på den.

Når ePost Global navngir en partner Peek kjenner, sier pakkekortet det (for eksempel «Delivery with PostNL», eller «Announced to PostNL, not received yet» mens denne partneren bare har forhåndsmeldingen om pakken og ingen egen skanning) og viser partnerens nummer etter EPG-nummeret, hvis ePost Global oppgir ett. Peek spør deretter den partneren også: under dens nummer, eller under EPG-nummeret hvis ePost Global ikke oppgir noe. Når ingen partner er navngitt, spør Peek mottakerlandets post for et postsporingsnummer, som over, og for et annet nummer den ene transportøren formen peker på. Peek spør bare transportører hvis egen sporing den leser. Så snart den transportøren viser en skanning som er minst like fersk som ePost Globals nyeste, følger Peek pakken der og beholder historikken fra ePost Global. Ellers blir Peek værende hos ePost Globals sporing og dens kopier av partnerens linjer. Det gjelder også for en pakke som GLS' europeiske nettverk leverer: ePost Global oppgir ikke hvilket nasjonalt GLS-selskap som leverer den.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 lokal tid den dagen pakken går ut til levering, så lenge ePost Globals egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Når en annen transportør tar over leveringen, følger Peek den transportørens takt. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg med «Every scan», «Important steps» eller «Delivery only». Peek kan ikke kontakte ePost Global eller butikken for deg.

## Spørsmål om sporing hos ePost Global

### Hva er PPX Track (RRD) og hvordan ser et EPG-nummer ut?

PPX Track (og RR Donnelley / RRD International Logistics) er andre navn som Peeks katalog kobler til ePost Global. Sporingsnumrene er `EPG` etterfulgt av 10 til 15 sifre, og Peek godtar også sporingslenker fra epgtrack.com eller PPX Track.

### Hva betyr «In transit to» i sporingen hos ePost Global?

`In transit to … tracking #: …` (eller `In transit via …`) vises rett etter `Parcel Shipped` og markerer overleveringen fra ePost Globals amerikanske behandlingssenter til partneren som frakter pakken videre, sammen med denne partnerens eget sporingsnummer.

### Hvorfor står sporingen min hos ePost Global fast på «Data Received»?

`Data Received` (og `Shipment in Transit to the ePost Global Processing Center` ett minutt senere) betyr bare at butikken har overført bestillingsdataene. ePost Global har ikke pakken fysisk før `Parcel Received and Processing` – spør butikken når den sendte forsendelsen.

### Hvem leverer ePost Global-pakker i landet mitt?

Den lokale partneren som navngis på ePost Globals overleveringslinje: i historikkene Peeks kode inneholder, inkluderer partnerne OSM Worldwide, DAI Post (New Zealand), ECMS Express, GLS' europeiske nettverk, Royal Mail (Storbritannia), PostNL via Spring og La Poste (Frankrike), i tillegg til mottakerlandenes nasjonale postselskaper for internasjonale postsporingsnumre.

### Hvordan kontakter jeg ePost Global?

Spør butikken først: det er den som bestilte leveringen. ePost Global oppgir to telefonnumre, +1 866-784-8444 og +1 310-784-8485, men ingen support-e-post, og for en pakke som har stoppet opp åpner Peeks lenke «Get help from ePost Global» ePost Globals kontakt-support-side.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tollavgift på 3 € per varetype opptil 150 € siden 1. juli 2026, EU-håndteringsgebyr på 2 € siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varetype uansett verdi, hva en varetype er
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – navn, EPG-formen, sporingslenker, sporingen, ordlyder og stadier, partnerlinjer, klokkeslett, partneren og nummeret dens, mottakerland, hva som utelates, hjelpeside
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer for Purolator og USPS, overlevering til partneren eller posten i landet ditt
:::
