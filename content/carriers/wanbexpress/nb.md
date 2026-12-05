---
title: WanbExpress sporing: WNB…YQ-numre, statuser og levering
description: Spor en WanbExpress-pakke (Wanb Express / WANB) fra Kina: WNB…YQ-numre, hva skanninger betyr, lokale bud (iMile, InPost, Poste Italiane) og toll.
slug: wanbexpress-sporing
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express eller WANB) er en kinesisk grenseoverskridende transportør hvis skanninger følger pakker ut av Kina, gjennom flyvningen og tollen, før den overleverer dem til lokale transportører som iMile (Tyskland), InPost (Storbritannia) eller Poste Italiane (Italia). Lim inn ditt 17-tegns `WNB…YQ`-fraktbrev i feltet over eller sjekk `tracking.wanbexpress.com` (beskyttet av reCAPTCHA) for å se skanninger og den leverende transportørens sporingsnummer.

## WanbExpress-sporingsnummer: slik ser det ut

WanbExpress' fraktbrev er WNB, to bokstaver, ti sifre og YQ, 17 tegn i alt. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, to bokstaver, ti sifre og YQ: et WanbExpress-fraktbrev. |
| `WNBKG482910573YQ` | Bare ni sifre: ikke WanbExpress' format. Sjekk om et siffer mangler. |
| `JSEKG4829105736YQ` | Slutter også på YQ, men starter med JSE: et [JS Express](carrier:js-express)-nummer. |
| `JXCKG4829105736YQ` | JXC foran: et [Juxi Express](carrier:juxi-express)-nummer. |

Flere kinesiske speditører avslutter fraktbrevene sine med YQ, hver med sine egne bokstaver foran: WNB er det som kjennetegner WanbExpress. Mellomrom, bindestreker og små bokstaver betyr ikke noe når du limer inn nummeret i Peek.

**Hvor du finner det.** Butikken oppgir nummeret i forsendelses-e-posten eller på ordresiden din. Finner du det ikke, se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

**En sporingslenke.** En lenke til WanbExpress' sporing som slutter på `?trackingNumbers=` og et nummer åpner nettopp den pakken. WNB-nummeret er delen etter likhetstegnet: kopier det derfra inn i Peek.

**Et ekstra nummer.** WanbExpress' sporing kan også vise nummeret den leverende transportøren bruker for pakken. Det nummeret tilhører den andre transportøren: slå det opp i sporingen deres, eller lim det inn i Peek som en egen pakke.

## Forklaring på WanbExpress' sporingsstatuser

WanbExpress' skanninger er på engelsk, hver med et tidspunkt og noen ganger et sted. Her er de i den rekkefølgen Peeks kode lister dem:

| WanbExpress sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Butikken har bestilt sendingen og sendt opplysningene. WanbExpress har ikke pakken ennå. | «Label created» |
| `Parcel received at Shenzhen Sorting Centre.` | Sorteringssentralen i Shenzhen i Kina har pakken: den første skanningen av selve pakken. | «Received by carrier» |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sortert og deretter på vei ut fra den sentralen. | «In transit» |
| `Customs declaration completed` | En tolldeklarasjon for pakken er ferdig. Ordlyden sier ikke hvilket lands toll, og det er ikke fortollingen: den heter `Custom clearance completed`. | «In transit» |
| `Parcel departure in Transit Facility, Parcel Departure` | Den har forlatt et transittanlegg. | «In transit» |
| `Parcel is leaving Airport, Parcel Leaving Port` | På vei med flyet til mottakerlandet. | «In transit» |
| `Parcel arrives at Airport, Parcel Arrival` | Landet i landet ditt eller i nærheten. Tollen kommer neste. | «In transit» |
| `Custom clearance completed` | Importtollen har sluppet den gjennom. | «In transit» |
| `Parcel received by in JFK01.` | WanbExpress registrerer den som mottatt for siste etappe. Ordlyden utelater hvem som mottok den. | «In transit» |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | En partners melding med egne ord, videresendt uten WanbExpress-kode: pakken er ikke overlevert til den ennå. | «Label created», eller et senere trinn hvis en skanning allerede har flyttet pakken |
| `In transit along Poste Italiane’s logistic network` | På vei til deg gjennom den leverende transportørens nettverk, her [Poste Italiane](carrier:poste-italiane)s. | «In transit» |
| `Parcel is out for delivery.` | På leveringsrunden. | «Out for delivery» |
| `Consignee absent, Consignee could not be found.` | Leveringspartnerens runde fant ingen. | «Delivery attempted» |
| `Placed in Parcelshop/Parcel locker` | Etter det mislykkede forsøket la partneren pakken i en pakkebutikk eller pakkeboks så du kan hente den. | «Ready for pickup» |
| `Parcel has been delivered.(Front door)` | Levert. `(Front door)` sier hvor den ble lagt. | «Delivered» |

**Den leverende transportørens skanninger.** Etter flyvningen sender WanbExpress' sporing videre den leverende transportørens egne skanninger med dens ord, for det meste uten WanbExpress-kode. På en pakke til Tyskland viser WanbExpress' historikk at [iMile](carrier:imile) leverer, med hver iMile-linje etter navnet på sentralen eller stasjonen i 【klammer】:

| iMile sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Received.` | iMiles sentral i mottakerlandet har pakken. | «In transit» |
| `Arrived.` | På leveringsstasjonen, depotet som leverer i ditt område. | «In transit» |
| `Dispatch task assigned to DA.` | En sjåfør (DA, delivery associate) er satt opp på runden, noe som kan være timer før den starter. | «In transit» |
| `Shipment out for delivery.` | På leveringsrunden. | «Out for delivery» |
| `<Route not completed>` | Runden tok slutt før sjåføren kom fram til pakken: ingen dør ble prøvd, så det er en forsinkelse, ikke et forsøk. Pakken går tilbake til leveringsstasjonen (DS). | «In transit» |
| `Back To DS.` | Tilbake på leveringsstasjonen (DS). | «Delivery attempted» rett etter runden (`Shipment out for delivery.`); etter et forsøk som alt er meldt, en melding som ikke endrer noe; etter `<Route not completed>`, «In transit» |
| `Scheduled to <2026-11-02> .` | Dagen som er satt opp for neste runde etter at pakken kom tilbake til stasjonen. | Beholder statusen den hadde |

Andre partneres bevegelser kommer gjennom på samme måte. På pakker til USA er `Parcel received by Transit Facility.` siste-mil-partnerens mottak ved et transittanlegg, `In Processing at Transit Facility.` sorteringen når den har pakken, `In Transit to Next Facility.` flyttingen mot anlegget som leverer, og `Parcel received by local Facility.` det anleggets mottak før leveringsrunden. `It is currently in transit to the next facility` og `The package is being transferred to the next facility` er en partners flyttinger mellom anlegg etter flyvningen, og `Shipment arrived to sorting centre / Shipment in the sorting centre` er en partners sorteringssentral som tar imot pakken før runden sin. Peek viser alle sju som «In transit». På en pakke til Storbritannia kan [InPost](carrier:inpost)s linjer komme gjennom før WanbExpress' sorteringssentral har skannet pakken: `Your parcel is on its way to InPost. Please check back for updates`, som Peek viser som «Label created», så `We have your parcel. Please check back for updates`, «Received by carrier». `We'll apply your My Account preferences to this parcel delivery` er InPosts merknad om at mottakerens kontoinnstillinger gjelder, ikke en skanning: Peek beholder den i historikken, men den endrer ikke trinnet. Det gjør heller ikke `Consignee Contacted`, en partners bud som ringer deg, logget i samme minutt som en runde som ikke fant noen.

**Tider.** Hver skannings tid kommer med sin tidsforskyvning fra UTC. Peek leser dem slik og viser dem alle i enhetens tidssone, nyest først. For oppholdene og overleveringene pakker fra Kina går gjennom, se [sporing av en pakke fra Kina](guide:tracking-from-china).

## Hvem leverer WanbExpress-pakker

WanbExpress' skanninger følger pakken ut av Kina, gjennom tollen og videre til en lokal transportør som leverer den. WanbExpress' sporing kan navngi den transportøren, gi dens nummer for pakken og vise et leveringsbilde. Peek utelater leveringsbildet. Når den kan se hvem den leverende transportørens nummer tilhører, viser den «Delivery with …» og følger den transportøren; ellers se på WanbExpress' sporing eller spør selgeren.

**Hva Peeks kode viser.** På en pakke til Tyskland viser WanbExpress' historikk iMile som leverandør, og én WanbExpress-skanning nevner Poste Italianes nettverk. På en pakke til Storbritannia kommer InPosts linjer gjennom.

**Leveringsforsøk og henting.** Uansett hvem som leverer gjelder dens egne regler: hvor mange forsøk den gjør, om den legger igjen lapp, hvor en ulevert pakke venter og hvor lenge. Peek fant ingen WanbExpress-regler for noen av disse. Når du kjenner transportøren og dens nummer, sjekk dens egen sporing og spør den hvordan du endrer levering. Se [mislykket levering](guide:missed-delivery).

## WanbExpress-pakke kommer ikke frem eller sporing står fast

**Nummer ikke funnet.** Hvis WanbExpress' sporing ikke kjenner nummeret, viser Peek «Waiting for WanbExpress» og fortsetter å sjekke. Hvis WanbExpress fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart for det, viser Peek «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.» Sjekk nummeret mot selgerens melding tegn for tegn: WNB, to bokstaver, ti sifre, YQ. Hvis ingenting kommer etter noen dager, spør selgeren om pakken virkelig ble sendt.

**Står fast på `Shipping Order Created.` eller `Parcel Data Received`.** Butikken har bestilt sendingen, men WanbExpress har ikke skannet pakken ennå. Spør butikken når den leverte fra seg pakken.

**Står fast etter `Parcel arrives at Airport, Parcel Arrival`.** Pakken venter mest sannsynlig på importtoll. Inn i EU (for eksempel Tyskland eller Italia) pålegges nettkjøpte varer 3 € i toll per vareslag på pakker verdt opptil 150 € og, siden 1. november 2026, et EU-håndteringsgebyr på 2 € per vareslag uansett verdi. Hvis du blir bedt om å betale importavgifter, se [pakker holdt tilbake i tollen](guide:customs); hvis den blir liggende lenge, si fra til selgeren. Mer i [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Ingenting etter `Custom clearance completed`.** Den leverende transportøren har pakken eller får den snart, og dens egen sporing kan ligge foran WanbExpress'. Finn dens navn og nummer i WanbExpress' sporing, eller spør selgeren hvilken transportør som leverer og under hvilket nummer.

**Leveringsforsøk.** Etter en linje som `Back To DS.` rett etter runden avgjør den leverende transportøren når den prøver igjen og hvor pakken venter. Spør den transportøren, ikke WanbExpress.

**Levert, men ingenting kom.** Se etter et leveringsbilde i WanbExpress' sporing, og spør deretter den leverende transportøren og selgeren. Mer i [levert men ikke mottatt](guide:delivered-not-received).

**Mistet eller returnert.** Selgeren bestilte pakken hos WanbExpress, så selgeren eller markedsplassen er den du skal be om refusjon eller en ny pakke. Se [mistede pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## WanbExpress telefonnummer og kundeservice

Peek kunne ikke sjekke WanbExpress' nettside, så denne siden oppgir ingen kontaktinformasjon for WanbExpress. Selgeren bestilte pakken hos WanbExpress og er den du skal spørre om bestillingen din, og markedsplassen hvis selgeren ikke svarer. For selve leveringen, spør den leverende transportøren.

## Spor en WanbExpress-pakke med Peek

[Peek](/) kjenner igjen et WanbExpress-nummer på formen: WNB, to bokstaver, ti sifre og YQ, som ingen annen transportør i katalogen bruker, og spør WanbExpress' sporing bare med det nummeret. Ingen konto, postnummer eller telefonnummer trengs.

WanbExpress' sporing svarer ikke før Googles reCAPTCHA har sjekket at en person spør, så Peek spør den fra en nettleser. Når sporingen fortsatt ikke svarer, går Peek til sporingstjenester og viser historikken de har, med deres ord. Den historikken kan ligge etter WanbExpress' egen.

Fra WanbExpress' sporing viser Peek statusen, hver skanning med sted samt avsender- og mottakerland fra WanbExpress' oppføring. Når den oppføringen markerer pakken som underveis, ute til levering eller levert, går Peek ut fra den, selv om ordene i den siste skanningen sier mindre. Peek viser ingen forventet leveringsdato.

Peek utelater leveringsbildene og mottakerens adresse som WanbExpress' sporing kan vise. Når WanbExpress' sporing gir den leverende transportørens nummer og Peek kan se hvem det tilhører, kan Peek vise «Delivery with …» og følge pakken i den transportørens sporing; ellers legger du også til dens nummer i Peek for dens egne skanninger. Peek følger over 5 500 transportører.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, og WanbExpress' sporing svarer, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 på WanbExpress' klokke den dagen pakken går ut til levering (hvert 5. når sjekken åpner en nettleser); ellers hver time. Mens sporingstjenester svarer i stedet, sjekker den hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen mens du har den åpen eller varsler er på. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om hver skanning, bare viktige trinn eller «Delivery only». «Important steps» (levering, henting, toll, mislykkede forsøk og returer) dekker leveringsrunden, et mislykket forsøk og leveringen, men ikke WanbExpress' tollinjer, som Peek regner som «In transit». Peek kan ikke kontakte WanbExpress eller selgeren for deg.

## Spørsmål om WanbExpress-sporing

### Hva er WanbExpress (Wanb Express / WANB)?

En kinesisk grenseoverskridende transportør, også kalt Wanb Express, WanBang Express eller WANB. I Peeks kode starter skanningene ved en sorteringssentral i Shenzhen, dekker flyvningen og tollen og fortsetter med den lokale transportørens skanninger i landet ditt.

### Hvor kan jeg spore en WanbExpress WNB…YQ-pakke?

Lim inn hele 17-tegnsnummeret `WNB…YQ` (`WNB`, to bokstaver, ti sifre, `YQ`) i feltet over eller på tracking.wanbexpress.com, som bruker Google reCAPTCHA og også kan vise den leverende transportørens navn og nummer.

### Hva betyr «Customs declaration completed» hos WanbExpress?

At en tolldeklarasjon for pakken din er ferdig — det er ikke importfortolling ennå, som vises som `Custom clearance completed`. Peek viser begge linjene som «In transit».

### Hvem leverer WanbExpress-pakker i Tyskland, Storbritannia, Italia eller USA?

En lokal transportør som WanbExpress' sporing kan navngi sammen med et ekstra sporingsnummer. Peeks kode viser iMile i Tyskland, InPost-linjer i Storbritannia, Poste Italianes nettverk i Italia og lokale amerikanske transitt-/leveringsanlegg; sjekk WanbExpress' sporing eller spør selgeren.

### Hvem kontakter jeg om en WanbExpress-pakke som sitter fast eller mangler?

Kontakt selgeren eller markedsplassen først, siden butikken bestilte sendingen hos WanbExpress; for leveringsproblemer på siste mil kontakter du den lokale transportøren når du har sporingsnummeret dens.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, WNB-nummerform, sporingen, reCAPTCHA-sjekken og lenken som åpner én pakke, skanningsformuleringer og trinnene deres, iMiles videresendte skanninger på en pakke til Tyskland og linjen for neste runde, USA-partnerens og andre partneres videresendte bevegelser, InPosts videresendte linjer på en pakke til Storbritannia og merknaden om kontoinnstillinger som ikke flytter noe, skanningen som nevner Poste Italianes nettverk, tider med UTC-forskyvninger, hva sporingen viser (leverende transportør, dens nummer, leveringsbilder, mottakers adresse), hva Peek beholder og utelater og sporingstjenestene den tyr til
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € toll per vareslag opptil 150 € siden 1. juli 2026, 2 € EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per vareslag som 3 €-tollen, uansett verdi
:::
