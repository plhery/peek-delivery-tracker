---
title: GOFO France sporing: GFFR-numre, statuser og hjelp
description: Spor en GOFO-pakke i Frankrike: hvordan GFFR- og CIFR-numre ser ut, hva GOFOs franske statuser betyr, og hvem du spør ved forsinkelse eller tap.
slug: gofo-france-sporing
published: 2026-10-11
updated: 2026-11-20
---

GOFO France er det franske nettverket til GOFO, en pakketransportør med nettverk i flere land, og leverer pakker innenfor Frankrike. Peeks transportørliste kjenner det også som CIRRO Parcel France. Sporingsnumrene starter med `GFFR` eller `CIFR`: spor et på GOFOs franske sporingsside, på gofo.com, eller lim det inn i feltet over. Ikke noe nummer ennå? Se [hvordan du finner et sporingsnummer](guide:find-tracking-number).

## GOFO-sporingsnummer: slik ser det ut

Dette er formene Peek fører opp under GOFO France, med store eller små bokstaver:

| Form | Oppdiktede eksempler |
| --- | --- |
| GFFR og 13 sifre | `GFFR1234567890123` |
| GFFR og 14 sifre | `GFFR48291736058418` |
| CIFR og 13 sifre | `CIFR1234567890123` |
| CIFR og 14 sifre | `CIFR12345678901234` |

En butikks egen referanse kan fungere i stedet for nummeret: `PK` og 20 sifre, noen ganger skrevet med bindestreker som `PK-1234567890123456789-0` (oppdiktet). Sporingen til GOFO France svarer også på disse referansene, og GOFO lagrer dem ved siden av sitt eget `GFFR`- eller `CIFR`-fraktbrev.

GOFOs øvrige nettverk følger samme mønster med sin egen landskode etter `GF` eller `CI`. `GFIT`- eller `CIIT`-numre tilhører [GOFO Italy](carrier:gofo-it), `GFNL` eller `CINL` GOFO Netherlands og `GFES` eller `CIES` GOFO Spain. `GFUS` med 14 sifre, `GF` med bare 13 eller `CR` med 12 tilhører [GOFO Express](carrier:gofo) i USA, et eget nettverk, og `GFCA` med 14 sifre tilhører [GOFO Canada](carrier:gofo-ca). Ingen av disse er et GOFO France-nummer. Mer om å skille formater fra hverandre: [formater på sporingsnumre](guide:tracking-number-formats).

## GOFO-sporingsstatuser: hva de franske ordene betyr

Peek leser GOFOs franske sporing, så skanningene vises med GOFOs franske ordlyd uansett hvilket språk du bruker. De vanligste, i den rekkefølgen en pakke møter dem:

| GOFO sier | Hva det betyr for deg |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Butikken klargjør pakken; GOFO har den ikke ennå. |
| `Expédition en transit vers GOFO` | På vei til GOFO, som ennå ikke har mottatt den. |
| `Arrivé au site de prise en charge` | På GOFOs mottakssted: GOFOs første egen skanning av pakken. |
| `Votre colis a été pris en charge au centre de tri` | Skannet inn på et sorteringssenter hos GOFO. |
| `Colis en cours d'acheminement` | På vei mellom GOFO-anlegg. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | Hos GOFOs regionkontor for ditt område, som leverer den. |
| `Le chauffeur est en route pour la livraison` | Ute med sjåføren. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Ikke levert: ingen var hjemme. |
| `Livré` | Levert. |

De to første linjene lurer mange: fram til `Arrivé au site de prise en charge` eller skanningen fra sorteringssenteret dukker opp, har ikke GOFO pakken, og Peek viser den som «Label created». En levering vises bare som `Livré` på alle språk: GOFOs egen leveringslinje kan si mer, blant annet opplysninger om mottakeren, som Peek utelater.

GOFOs sporing deler også pakker inn i brede kategorier. `Alerte` er et problem GOFO har flagget, som Peek viser som «Needs attention»; alene betyr det ikke at det ble gjort et leveringsforsøk. `Retourné` er en pakke som går tilbake til avsenderen, vist som «Returned to sender».

## GOFO-pakke forsinket, misset, borte eller skadet

**Hvor lang tid tar det?** GOFO oppgir at en pakke vanligvis leveres tre til fem virkedager etter ankomst til Frankrike, og én til to virkedager etter at sporingen viser «En cours de livraison» (GOFOs uttrykk, ikke en Peek-status); GOFO kan ikke oppgi noe eksakt leveringstidspunkt. En pakke fra land utenfor EU må fortolles først: før den er registrert på et GOFO-lager, kan sporingen stå stille. For toll, merverdiavgift og håndteringsgebyret på 2 € per produkttype som gjelder fra 1. november 2026, se [pakker holdt tilbake i tollen](guide:customs).

**Beveger seg ikke.** Peek fortsetter å spørre GOFO. Hvis fire dager går uten ny skanning før pakken er ute til levering, sier Peeks pakkeside fra og lenker til hjelpesiden til GOFO France («Get help from GOFO France»). Står det bare `Votre colis est en cours de préparation par l'expéditeur` eller `Expédition en transit vers GOFO`, skriver siden i stedet fra dagen etter «The sender hasn’t handed it to GOFO France yet.» GOFO ber deg ta kontakt hvis ingenting endrer seg på mer enn fem virkedager i Frankrike eller EU. Se også [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Misset levering.** Etter `Échec de la livraison, motif : Le destinataire n'est pas chez lui` viser Peek «Delivery attempted»; et mislykket forsøk med en annen årsak etter `motif :` vises som «Needs attention». GOFO gjør opptil tre leveringsforsøk; hvis de mislykkes, oppbevarer det pakken på lageret i 14 dager: ta kontakt innen den fristen for å avtale ny levering, ellers går pakken tilbake til avsenderen. GOFO tilbyr verken hentested, endring av leveringsdato eller retur på forespørsel: vil du sende tilbake en pakke du ikke lenger vil ha, går du via butikken. Når du ikke er hjemme, kan sjåføren også legge pakken i postkassen eller hos en nabo: gi GOFO beskjed på forhånd dersom du ikke ønsker det. For å endre adressen bruker du skjemaet sendt fra cs@fr.gofo.com før pakken overleveres til sjåføren; hvis du ikke fikk det eller lenken er utløpt, ta raskt kontakt med GOFO. Se [misset levering](guide:missed-delivery) for hva du bør sjekke.

**Forsinket.** Etter EUs forbrukerregler må en butikk levere innen 30 dager med mindre dere avtalte en annen tid. Gjør den ikke det, gir du den en rimelig tilleggsfrist; hvis også den løper ut, kan du heve kjøpet og få pengene tilbake.

**Merket `Livré`, men borte.** Se først på leveringsbeviset på GOFOs sporingsside: der står det hvor pakken ble lagt, noen ganger med bilde (Peek viser det ikke). Sjekk postkassen, spør naboer eller vaktmesteren i bygget, og meld fra til GOFO raskt; bilder av utsiden og inngangen til huset eller bygningen din kan få fortgang i undersøkelsen, men er ikke påkrevd. Butikken har ansvaret for å levere bestillingen din: det er butikken som skal kontakte transportøren og bevise at pakken ble levert, og hvis den ikke kan det, sende varen på nytt eller gi deg pengene tilbake. Mer i [levert men ikke mottatt](guide:delivered-not-received).

**Skadet.** Butikken er ansvarlig for enhver skade fra avsendelse til du mottar pakken, selv om den skjedde under transporten. Kontroller pakken foran sjåføren når du kan. Mer i [skadede pakker](guide:damaged-parcel).

## GOFO France kundeservice

Hjelpesiden til GOFO France ligger på den franske nettsiden gofo.com, og Peek lenker til den som «Get help from GOFO France» når pakken er hos GOFO og fire dager går uten ny skanning før den er ute til levering. Den 10. november 2026 oppga den følgende for mottakere:

- **Telefon:** +33 9 70 70 90 65, mandag til fredag kl. 9.00–18.00, unntatt helligdager;
- **E-post:** cs@fr.gofo.com.

Kontakt GOFO om selve leveringen: leveringsbevis, et nytt forsøk, adressen. Ved en forsinket, tapt eller skadet bestilling starter du med butikken som sendte den, siden butikken svarer for leveringen. Ha `GFFR`- eller `CIFR`-nummeret og ordrenummeret ditt klart.

## Spor en GOFO France-pakke med Peek

[Peek](/) gjenkjenner `GFFR`- og `CIFR`-numre av seg selv. Du kan også lime inn en lenke fra GOFOs franske sporingsside (på gofo.com eller gofoexpress.fr, med `id=` og nummeret). En `PK`-referanse fungerer også: Peek spør GOFO France om den og viser transportøren så snart GOFO kjenner nummeret.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, leser Peek GOFOs franske sporing opptil hvert 10. minutt, og opptil annethvert minutt fra kl. 6.00 lokal tid den dagen GOFO skanner pakken som ute til levering, så lenge GOFOs egen sporing svarer (bare gjennom sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den viser statusen, historikken med stedet GOFO oppgir for hver skanning, leveringstiden og disse stedene på et kart, og kan varsle deg ved hver skanning, bare ved viktige steg eller bare på leveringsdagen. Der GOFO kun oppgir en depotkode eller landet, viser skanningen ikke noe sted. GOFO oppgir hver skannings lokale tid, og Peek regner den om til din tidssone; på peektracker.com og i iPhone- og Android-appene oppgir siste linje under historikken den («Times are in your time zone: …»). Inntil GOFO oppfører en første skanning, viser Peek «Waiting for GOFO France» og fortsetter å spørre i stedet for å kalle nummeret ukjent med en gang. Hvis GOFO fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart på det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. Hvis GOFO lister opp forsendelsen men ikke har skannet den ennå, kjenner GOFO nummeret: Peek fortsetter å sjekke og viser «Waiting for GOFO France», uten oppfordring om å sjekke nummeret. Peek viser GOFOs forventede leveringsdato inntil pakken er ute til levering, levert, returnert eller på et hentested; den viser ingen vekt og utelater leveringsbilder og GOFOs meldinger. Den kan ikke kontakte GOFO eller butikken for deg.

## Spørsmål om GOFO-sporing

### Hva betyr «Expédition en transit vers GOFO»?

Pakken er på vei til GOFO, som ennå ikke har mottatt den. GOFOs egen første skanning kommer deretter: `Arrivé au site de prise en charge` eller `Votre colis a été pris en charge au centre de tri`. Fram til da viser Peek pakken som «Label created».

### Er GOFO ekte?

Ja. GOFO FRANCE er et fransk SAS oppført i INSEEs Sirene-register under Siren 978 559 839, aktivt siden mai 2023, med hovedkontor i Marly-la-Ville (Val-d'Oise).

### Er GOFO det samme som CIRRO Parcel?

I Frankrike, når det gjelder sporing, ja: Peeks transportørliste gir GOFO France det andre navnet CIRRO Parcel France. En sporing som bare sier «Cirro» kan mene GOFOs franske, italienske eller nederlandske nettverk, eller Cirros egen grenseoverskridende linje, som overleverer pakker til nasjonale postvesen under deres numre.

### Hva kan jeg gjøre hvis GOFO-pakken min er borte?

Kontakt butikken. Etter EUs regler svarer den for leveringen til pakken når deg, så hvis den ikke kan bevise levering, må den sende varen på nytt eller refundere deg. Mer i [tapte pakker](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-post, åpningstider; ofte stilte spørsmål (på fransk): leveringstider, «En cours de livraison», ingen eksakt tid, fortolling, sporingen beveger seg ikke, forsøk, lager, postkasse eller nabo, intet hentested, datoendring eller retur, adresseskjema og utløpt lenke, leveringsbevis, bilder til undersøkelsen
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – håndteringsgebyr på 2 € siden 1. november 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, aktivt siden 26. mai 2023, hovedkontor i Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – levering innen 30 dager, tilleggsfrist, skade til mottak
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – butikken beviser levering, kontroll av pakken ved levering
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer, PK-referanser, lenker, franske skanningsformuleringer og kategorier, CIRRO Parcel France, hva Peek viser og utelater
:::
