---
title: XYL-Ships sporing: NUDE- og XLWL-numre og statuser
description: Spor en XYL-Ships-pakke (FXYL) fra Kina: NUDE- og XLWL-nummerformater, hva transitt- og leveringsstatusene betyr, stille opphold og hvem du spør.
slug: xyl-ships-sporing
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, også sett som FXYL) er en kinesisk grensekryssende logistikkleverandør med kvalifikasjoner som luftfraktsalgsagent anerkjent av Civil Aviation Administration of China (CAAC) og IATA. Ved siden av kommersiell fly-, sjø-, jernbane- og veifrakt flytter selskapet grensekryssende enkeltstående småpakker for netthandel fra Kina til internasjonale destinasjoner og overleverer dem til lokale post- eller budpartnere for endelig levering. Du kan slå opp en pakke via valget «Track Order» på [xylships.com](https://xylships.com/), eller lime inn sporingsnummeret ditt i feltet ovenfor.

## XYL-Ships-sporingsnumre: NUDE- og XLWL-formater

Sjekk nettbutikkens leverings-e-post eller ordrehistorikksiden for sporingsnummeret. Småpakker fra XYL-Ships har vanligvis en 16 eller 17 tegn lang alfanumerisk kode som starter med `NUDE`, `XLWL` eller `FXLP` og slutter med `EX`, `EXP` eller `DH`:

| Format (oppdiktet) | Hva det er |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 sifre og `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 sifre og `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 sifre og `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 sifre og `DH`. |

Fordi disse kodene er særegne for XYL-Ships, kolliderer de ikke med nasjonale poststrekkoder. Hvis butikken i stedet ga deg en internasjonal S10-kode fra posten (to bokstaver, ni sifre og to landbokstaver som `CN`) eller en budspesifikk kode, se [sporingsnummerformater](guide:tracking-number-formats) for å se hvilken transportør den tilhører.

## Hva XYL-Ships-sporingsstatuser betyr

XYL-Ships publiserer sine sporingsmilepæler på engelsk og følger pakken fra avgangssorteringen i Kina gjennom hovedtransporten og inn til mottakerlandets lokale distribusjonspartner:

| XYL-Ships sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships har mottatt og skannet pakken ved sitt avgangssorteringssenter. | «In transit» |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Beveger seg gjennom avgangssorteringslagre før overlevering til hovedtransport. | «In transit» |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Overlevert til det internasjonale hovedtransportselskapet, sendt fra Kina og ankommet mottakerlandets mottakssenter. | «In transit» |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Flyet med pakken har lettet og deretter landet, før tollbehandlingen. | «In transit» |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Ved grensetollen i mottakerlandet; importfortollingen pågår. | «At customs» |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Tollen holder tilbake eller kontrollerer pakken og har ennå ikke frigitt den (den første linjen gjentas hver dag pakken blir holdt tilbake). | «At customs» |
| `Customs clearance delayed: … in duties pending payment` | Tollen holder pakken tilbake til avgiftene som linjen oppgir (et beløp og valutaen), er betalt. | «At customs» |
| `Arriving at the local sorting warehouse` | På sorteringslageret i mottakerlandet, etter importfortollingen. | «In transit» |
| `Released and the package is being transferred`, `Package is being transferred locally` | Frigitt i mottakerlandet og på vei inn i lokal innenrikstransport. | «In transit» |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Overført til den lokale leveringspartnerens behandlingsavdeling og sendt videre mot dens transitthub. | «In transit» |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sortert ved den regionale transitthuben og transportert til mottakerbyen din for lokal overlevering. | «In transit» |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Det lokale leveringsbudet har pakken, men leveringsruten har ikke startet ennå. | «In transit» |
| `Parcel currently being delivered` | Ute på det lokale budets leveringsrute i dag. | «Out for delivery» |
| `Delivered` | Registrert som levert på destinasjonen din. | «Delivered» |

Legg merke til to linjer nær slutten av reisen som er lette å misforstå. `Arriving at the destination city, about to distribute to the post office` betyr at pakken blir overlevert til det lokale post- eller partnernettverket, ikke at den ligger og venter på at du skal gå til skranken på et postkontor. På samme måte blir `The courier has received this parcel for delivery and will set a delivery time shortly` stående i «In transit» fordi ingen leveringsrute har begynt ennå — vent på `Parcel currently being delivered` for å forvente ankomst den dagen.

## Hvordan grensekryssende levering med XYL-Ships fungerer

På [xylships.com](https://xylships.com/) presenterer XYL-Ships kommersiell luftfrakt (inkludert innenriks 6-timers og 12-timers premiumluftfrakt og FBA dør-til-dør-konsolidering), sjøcontainerkonsolidering, jernbane- og veitransport samt grensekryssende håndtering av enkeltstående småpakker for netthandel — og viser til et kundetilfelle for enkeltstående småpakker med 99% fullføring innen 20 dager.

**Lokal siste-mil-levering.** Som XYL-Ships' egne sporingslinjer viser, blir en pakke, så snart den når mottakerlandet, overført til en lokal transportpartner eller et postkontor for endelig levering.

**Leveringsregler og manglende detaljer.** `xylships.com` publiserer ikke antall leveringsforsøk til mottaker, pakkeboksregler, oppbevaringsfrister, transportgarantier eller reklamasjonsfrister. Når pakken først kommer inn i landet ditt, avhenger de faktiske prosedyrene ved døren (levering hos nabo, trygt sted eller liggedager etter hentelapp) av den lokale post- eller budpartneren som fullfører leveringen.

**Importavgifter og toll.** Fordi sendinger med XYL-Ships sendes fra Kina, er pakker som kommer inn i EU, Storbritannia, USA eller andre regioner underlagt landets regler for importmoms og toll. For sendinger som kommer inn i EU gjelder en tollavgift på €3 per vareslag på pakker opptil €150, og et EU-håndteringsgebyr på €2 per vareslag uansett verdi. Se [pakker som holdes i tollen](guide:customs) for hvordan tollkontroller i mottakerlandet påvirker leveringen.

## XYL-Ships-pakke står fast, er stille eller ikke mottatt

Når du har kjøpt en vare i en nettbutikk sendt via XYL-Ships, er selgeren din avtalepart og hovedkontakt for forsinkelser, refusjoner eller erstatningsordrer.

**Lang stillhet under transitt.** Flere dagers opphold er vanlig mellom `Departed from origin transportation center` og `Arrived at destination transportation center` mens pakker venter på fly, fortolling og ankomstskanninger i mottakerlandet. Se [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Ingen lokalt sporingsnummer i Peek.** Peek følger pakken gjennom den lokale partneren under `NUDE`- eller `XLWL`-nummeret ditt og viser ingen egen lokal referanse. Hvis leveringen mislykkes og du trenger navnet på eller nummeret til den lokale partneren, spør selgeren.

**Merket `Delivered`, men ikke å finne.** Sjekk postkasse, inngangsparti, resepsjon i bygningen og naboer først. Hvis den fortsatt ikke dukker opp, meld fra til selgeren umiddelbart og be om leveringsbevis. Se [levert men ikke mottatt](guide:delivered-not-received).

**Skadet, tapt eller returnert.** Ta vare på bilder av skadet emballasje og kontakt butikken med én gang, eller åpne en kjøperbeskyttelsessak hos betalingsleverandøren eller markedsplassen før ordrefristen utløper. Se [skadet pakke](guide:damaged-parcel), [tapt pakke](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## Kontakte XYL-Ships (og hvorfor du bør spørre selgeren først)

`xylships.com` er et bedriftsnettsted for spedisjon med minimale detaljer for kundestøtte til privatpersoner:

- **E-post:** `fzxyl9527@163.com` (den eneste kontakten som er oppført i bunnteksten på [xylships.com](https://xylships.com/)).
- **Telefon, gateadresse og reklamasjonsportal:** ingen publisert på `xylships.com`.

Fordi XYL-Ships jobber med bedriftsavsendere fremfor private detaljmottakere, bør du kontakte nettbutikken eller markedsplassen først ved savnede pakker, adressefeil eller refusjoner — forhandleren har direkte tilgang til sin fraktkonto og kjøperbeskyttelsesprosessene.

> Behandle uventede SMS-er eller e-poster som ber deg klikke på en betalingslenke for å «låse opp» eller «ombooke» en XYL-Ships-pakke med skepsis. Bekreft enhver ekte tollbetaling direkte hos landets posttjeneste eller tollmyndighet, aldri gjennom en ubekreftet tekstmelding. Se [svindel-SMS-er om levering](guide:delivery-scam-texts).

## Spore en XYL-Ships-pakke med Peek

[Peek](/) gjenkjenner automatisk sporingsnumre i formatene `NUDE` (`NUDE` + 10 sifre + `EX`), `XLWL` (`XLWL` + 10 sifre + `EX` eller `EXP`) og `FXLP` (`FXLP` + 10 sifre + `DH`) som XYL-Ships med høy sikkerhet. Fordi XYL-Ships ikke bruker transportørspesifikke sporings-URL-er i Peek, limer du inn selve sporingsnummeret i stedet for en lenke; hvis du noen gang må velge transportøren manuelt, trykker du «Change» når du legger til eller «Change carrier» på pakkeskjermen og velger XYL-Ships (søk på «FXYL» finner den også).

Peek leser XYL-Ships' JSON-sporingsfeed direkte og viser stadiet («In transit», «At customs», «Out for delivery» eller «Delivered»), XYL-Ships' engelske skanningsbeskrivelser, skanningsstedet når feeden inkluderer et, og tidsstempler med eksplisitte tidssoneforskyvninger (vist i enhetens tidssone). Peek dropper avsenderens adressefelt samt interne kundereferanser. Den viser ingen forventet dato, vekt, lokalt transportørnummer eller leveringsbilde. Mens pakken er på vei, kan ruten på ditt eget kart ende i mottakerens by; delte lenker viser ikke byen.

Mens du har pakken åpen i Peek, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt; den dagen XYL-Ships viser `Parcel currently being delivered`, hvert 2. minutt fra kl. 6.00 etter klokken i XYL-Ships' nyeste skanning, så lenge XYL-Ships' egen sporingstjeneste svarer. Ellers sjekker Peek hver time. Etter 12 timer med bare «Label created» eller «Received by carrier», eller to dager uten nytt, sjekker den hver time uansett hvordan du følger den, og hver 6. time etter sju dager på «Label created». Når XYL-Ships' sporingstjeneste ikke svarer og Peek følger pakken gjennom sporingstjenester alene, sjekker den hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på utleveringsdagen mens du har den åpen eller har varsler på. Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering.

Når den nyeste skanningen er fire dager gammel og pakken fortsatt står på «Label created», «Received by carrier» eller «In transit», merker Peek den med dagen til den skanningen, for eksempel «No tracking update since Mon 12 Oct». Pakkesiden sier da «Parcels often go quiet on long flights, at customs or over a weekend.». Etter tre uker uten ny skanning sier den «Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.». En sending som fortsatt står på «Label created», får ingen av disse meldingene: Peek sier da «The sender hasn’t handed it to XYL-Ships yet.»

Du kan velge varslingsinnstillinger for «Every scan», «Important steps» eller «Delivery only». Peek overvåker bare sporingen og kan ikke oppgi den lokale transportøren eller kontakte XYL-Ships for deg.

## Spørsmål om XYL-Ships-sporing

### Hva er XYL-Ships (FXYL)?

XYL-Ships International Logistics er en kinesisk speditør og grensekryssende netthandelstransportør med luftagentkvalifikasjoner fra CAAC og IATA. Forhandlere bruker den til å flytte småpakker ut av Kina før de overleveres til lokale transportører i landet ditt.

### Hva betyr sporingsnumrene `NUDE...EX` og `XLWL...EX`?

Begge prefiksene er sporingsformater for XYL-Ships: `NUDE` eller `XLWL` etterfulgt av 10 sifre og `EX` (eller `EXP` på noen `XLWL`-pakker). Lim hele koden inn i Peek eller i Track Order-feltet på [xylships.com](https://xylships.com/).

### Hvorfor sier XYL-Ships-sporingen min `about to distribute to the post office`?

Det betyr at pakken har kommet frem til mottakerbyen din og er i ferd med å bli overlevert til den lokale post- eller leveringspartneren for siste-mil-levering. Vent på `Parcel currently being delivered` før du forventer levering den dagen.

### Hvem leverer XYL-Ships-pakker i landet mitt?

XYL-Ships overfører pakker til en lokal transportpartner eller posttjeneste etter mottak i mottakerlandet, og sporingslinjene navngir ikke den lokale transportøren; Peek viser ikke noe annet sporingsnummer. Hvis leveringen mislykkes, spør selgeren om den lokale transportørens opplysninger.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC- og IATA-kvalifikasjoner som luftfraktsalgsagent, fly-, sjø-, jernbane-, vei- og grensekryssende enkeltstående småpakketjenester, Track Order-oppslag og kontakt-e-post `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – gjenkjenning av formatene `NUDE`, `XLWL` og `FXLP`, FXYL-alias, JSON-sporing, kartlegging av engelske statuser, utelatte felter og oppdateringsfrekvens
:::
