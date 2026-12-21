---
title: Latvijas Pasts sporing: LV-nummer, statuser og pakkebokser
description: Spor en Latvijas Pasts (Latvias post) pakke: LV-postnumre, sporingsstatuser, 7 dagers pakkebokser, Unisend, omdirigering og kundeservice.
slug: latvijas-pasts-sporing
published: 2026-11-29
updated: 2026-11-29
---

Latvijas Pasts (Latvian Post) er Latvias statseide nasjonale postvesen og driver landets største nettverk av pakkebokser. Spor en `…LV`-sending (eller en innkommende utenlandsk postpakke) på engelsk med språkvelgeren på [mans.pasts.lv/track](https://mans.pasts.lv/track), eller lim inn nummeret i feltet ovenfor. Nummeret kommer fra butikkens sendingsmelding, eller fra bud-SMS-en fra Latvijas Pasts før levering.

## Latvijas Pasts sporingsnummer

En sending postlagt hos Latvijas Pasts har et 13-tegns [internasjonalt postnummer](guide:tracking-number-formats) (på engelsk): to bokstaver, ni sifre og deretter `LV`. De første bokstavene forteller hvilken tjeneste som er brukt:

| Første bokstaver (oppdiktede eksempler) | Hva det er |
| --- | --- |
| `RR482917367LV` | Rekommandert sending: du signerer ved mottak. |
| `LA482917367LV` | Sporbar sending: spores på hvert trinn, legges i postkassen uten signatur. |
| `CA482917367LV` | Pakke: du får en hentemelding for å hente den på postkontoret. |
| `EE482917367LV` | Express Mail Service (EMS). |

Simple- eller Economy-sendinger registreres ikke på noe trinn, så de kan ikke spores og det utbetales ingen erstatning ved skade. Hvis du ikke har noe nummer, kan sendingen ha blitt sendt på denne måten; se [hvordan finne et sporingsnummer](guide:find-tracking-number) (på engelsk).

Her leter du: budets SMS inneholder sendingsnummeret, forventet ankomsttid og en lenke for å omdirigere pakken. SMS-en for pakkeboks oppgir pakkeboksens adresse, hentefristen og koden for å åpne luken.

Andre landbokstaver betyr et annet postvesen: `…LT` er [Lietuvos paštas](carrier:lietuvos-pastas), `…EE` er [Omniva](carrier:omniva). En sending fra utlandet beholder sitt utenlandske nummer, og `mans.pasts.lv/track` tar også imot disse så snart Latvijas Pasts har sendingen; utenlandske skanninger viser da landet i stedet for et latvisk postkontor.

## Hva sporingsstatusene hos Latvijas Pasts betyr

Sporingen viser hvert trinn med dato, klokkeslett og det latviske postkontoret. Over listen går en femtrinns linje fra `Shipment created` til `Delivered to recipient`. Her er de engelske formuleringene i vanlig rekkefølge:

| Status hos Latvijas Pasts | Hva det betyr for deg |
| --- | --- |
| `Electronic data about shipment received` | [Avsenderens data](guide:tracking-statuses) (på engelsk) har nådd Latvijas Pasts. Posten har ikke sendingen ennå. |
| `Item information received` | Avsenderen har registrert sendingen; Latvijas Pasts har den heller ikke ennå. |
| `Item received from sender` | Latvijas Pasts har mottatt sendingen. |
| `Item posted / received from customer` | Innlevert på postkontor; det utenlandske postvesenets innleveringsskanning på en sending fra utlandet har samme ordlyd. |
| `Item sent to the processing facility` | Har forlatt postkontoret der den ble innlevert, på vei til sortering. |
| `Item arrived at office of exchange` | Ved det internasjonale utvekslingskontoret i Riga eller i utlandet. |
| `Item sent to the Customs` | Fremstilt for toll ved utvekslingskontoret idet sendingen forlater avsenderlandet. |
| `Item returned from Customs` | Tollen har frigitt den. Ikke en retur til avsender. |
| `Item sent abroad` | Har forlatt utvekslingskontoret på vei mot mottakerlandet. |
| `Item sent abroad (EDI-received)` | Posten i utlandet har sendt sendingen mot Latvia; Latvijas Pasts kjenner til den via det postvesenets elektroniske data. |
| `Item accepted for temporary storage` | En sending fra utlandet, lagret midlertidig under tolltilsyn til den er fortollet. Ikke et mottak fra avsender. |
| `Electonic notification (SMS) of customs clearance sent to recipient` | Det er sendt deg en SMS om fortollingen av sendingen (stavefeilen er Latvijas Pasts’ egen). Den ligger fortsatt på midlertidig lager. |
| `Customs clearance completed, item to be delivered to recipient` | Fortollet; går videre til kontoret som skal levere den. |
| `Item arrived at processing facility`, `Item arrived at sorting centre` | På et sorteringssenter. |
| `Item sent to next processing facility` | På vei til neste sorteringssenter. |
| `Item sent to delivery facility` | På vei til kontoret som skal levere eller utlevere den. |
| `Item received at delivery office` | På kontoret som skal levere eller utlevere den. Den kan fortsatt gå ut til levering derfra. |
| `Item redirected` | Sendt et annet sted, for eksempel til et annet hentested (se Omdirigering nedenfor). |
| `Item address re-labelled` | Ometikettert for ny adresse, dit den nå sendes. |
| `Item handed over for delivery` | Ute til levering. |
| `Unsuccessful delivery attempt` | Leveringen mislyktes: se mislykkede leveringer nedenfor. Hvis den står på nøyaktig samme sekund som `Item address re-labelled`, registrerer den imidlertid en omdirigering: sendingen går videre, for eksempel til et annet hentested, og Peek viser «In transit», ikke «Delivery attempted». |
| `Notification - pick-up invitation printed`, `Electronic notification (SMS) - pick-up invitation sent to recipient` | Klar for henting: postkontoret har skrevet ut en hentemelding til deg eller sendt den på SMS. |
| `Item arrived at pick-up point` | En skanning fra et utenlandsk postvesen: sendingen venter på et hentested i utlandet. Den angir landet, ikke selve stedet. |
| `Item delivered` | Levert, også når mottakerlandets postvesen leverer en sending sendt til utlandet. |

`Item returned from Customs` er den som bekymrer folk: den betyr at sendingen er tilbake fra tollkontrollen og beveger seg videre, ikke at den sendes i retur. `Item awaiting next planned cycle` betyr at den venter på neste avgang ved utvekslingskontoret. En butikkpakke som rutes gjennom et transittpunkt har egne formuleringer: `Parcel notify received` og `Parcel data received` (bare dataene; ikke overlevert ennå), `Parcel has arrived at transit location` (første skanning), `Parcel collected at transit location`, `Parcel sent to destination country`, `Parcel has arrived in last mile` (har nådd mottakerlandets nettverk) og `Parcel has gone thought last mile customs` (sporingens egen skrivemåte: den har passert tollen der). For toll og EU-gebyrer på pakker utenfor EU, se [pakker i tollen](guide:customs) (på engelsk).

Hvis sporingen sier `No information received on the tracking of the postal item. Please, try again!`, kontroller nummeret eller vent: sendingen er kanskje ikke skannet ennå, og en sending fra utlandet dukker opp når det utenlandske postvesenet har sendt sine data. `Postal item number entered incorrectly. Please check it and enter it again.` betyr at nummeret er skrevet feil. Hvis et riktig nummer forblir ukjent i flere dager, spør avsenderen om sendingen ble sendt med sporing: Simple- og Economy-sendinger dukker aldri opp.

## Latvijas Pasts pakkebokser, bud og mislykkede leveringer

**Pakkebokser.** Når sendingen når en pakkeboks får du en SMS med adressen, hentefristen og en sekssifret kode (samt en e-post hvis avsenderen oppga adressen din). Den ligger i opptil syv dager; hvis den fortsatt ligger der på tredje dag sendes koden på nytt, og du får en påminnelse før fristen løper ut. Blir den ikke hentet innen syv dager regnes den som ulevert og returneres til avsender; en sending med lengre lagringstid flyttes i stedet til nærmeste Customer Service Location, som oppbevarer den i 30 dager. Hvis koden aldri kom, be avsenderen kontakte Latvijas Pasts: telefonnummeret rettes bare på avsenderens forespørsel. Pakkeboksene tar pakker opptil 30 kg og 38 × 38 × 58 cm.

**Unisend-pakkebokser.** En pakke sendt fra Latvia til en Unisend-pakkeboks i Litauen eller Estland venter også i syv dager, med koden sendt på SMS og e-post (til et latvisk, litauisk eller estisk nummer) og på nytt etter 48 timer. Hvis ingen henter den, sendes den rett tilbake til avsender.

**Bud på døren.** Latvijas Pasts opplyser at de forsøker å levere opptil tre ganger. Hvis et forsøk mislykkes og du ikke har omdirigert pakken, legger budet igjen en beskjed og kommer tilbake; mislykkes også dette, settes pakken på lager: du kan hente den på hovedpostkontoret (Main Post Office) eller ringe kundeservice for å avtale et annet alternativ. Avsenderen bestemmer hvor lenge den lagres. En Express Mail (EMS)-sending som ikke treffer deg legger igjen en «You have received a shipment»-lapp i postkassen: ring nummeret på lappen for å avtale ny levering, med sendingsnummeret klart.

**Postkontor eller kundesenter.** Du får en SMS eller skriftlig melding som oppgir kontoret. Ta med legitimasjon; førerkort godtas for sendinger verdt opptil €150. Du kan hente uten meldingen hvis du kjenner sendingsnummeret, eller ringe nummeret på meldingen for å få den levert til adressen din mot et leveringsgebyr ved overlevering. En annen kan hente med din fullmakt og sitt eget pass eller ID-kort. For rekommanderte eller forsikrede sendinger sendes en andre melding etter 5 dager, og sendingen går tilbake til avsender hvis den ikke hentes innen 30 dager fra den første. Hvis etiketten bare viser deler av navnet ditt og sendingen kommer fra en utenlandsk nettbutikk, ta med bekreftelse på at bestillingen er din i tillegg til legitimasjon.

**Omdirigering.** Hvis avsenderen oppga telefonnummeret ditt eller du har meldt deg på SMS-varsler, inneholder SMS-en en lenke for å sende sendingen til en pakkeboks, et kundesenter eller en annen adresse, eller til gratis-tjenesten «Postman at home» der adressen din tilbyr det. Omdirigeringssiden lister pakkeboks som gratis, Customer Service Location til €1,89 og bud til adresse til €4,99 inkl. mva. Du kan ikke omdirigere en sending som allerede ligger i en pakkeboks eller er under tollkontroll, heller ikke sende til pakkeboks en rekommandert eller forsikret sending med leveringsbevis, eller en oppkravssending større enn 38 × 38 × 58 cm. Når du melder deg på SMS-varsler kan du også velge en favorittpakkeboks for sendingene dine.

## Latvijas Pasts pakke mistet, skadet eller forsinket

En reklamasjon for en mistet eller skadet pakkeboks-sending må komme fra avsenderen, så hvis du handlet på nett, skriv til butikken. Reklamasjonen må oppgi innhold og verdi med kvittering, faktura eller betalingsbekreftelse samt bilder av eventuell skade. Latvijas Pasts behandler reklamasjoner innen én måned.

Når et bud leverer en rekommandert eller forsikret sending, sjekk innholdet foran budet slik at en rapport kan signeres. Hvis du åpner den alene og finner skade, ta bilder og kontakt avsenderen for erstatning eller refusjon; Latvijas Pasts sier at kompensasjon da ikke er deres ansvar.

For en sending sendt til utlandet som ikke har kommet frem, kan avsenderen be om internasjonal etterlysning: dette er gebyrbelagt innen én måned etter innlevering og gratis når 30 dager har gått.

Står sporingen stille eller holdes pakken i tollen på vei inn? Se [sporing som ikke oppdateres](guide:tracking-not-updating) (på engelsk) og [pakker i tollen](guide:customs) (på engelsk).

## Latvijas Pasts kontakt og kundeservice

Kanalene på `pasts.lv`:

- **Telefon:** `+371 27008001` (pakkeboksvilkårene oppgir også `+371 67008001`).
- **E-post:** `info@pasts.lv`.
- **Åpningstider:** mandag til fredag 8:00–19:00, lørdag 9:00–17:00, stengt søndag.
- **Meld et problem:** skjemaet på [mans.pasts.lv/complaint](https://mans.pasts.lv/complaint), behandles i kundesenterets åpningstid.

> Latvijas Pasts advarer mot falske SMS-er og e-poster som ber deg bekrefte sendingsdetaljer eller adressen din, eller betale toll på falske nettsteder. Ekte e-poster slutter alltid på `@pasts.lv`, nettstedet er `www.pasts.lv`, og selskapet ber aldri om bank- eller kortdetaljer på SMS eller e-post, og aldri om en Smart-ID-bekreftelse.

## Sporing av Latvijas Pasts med Peek

[Peek](/) gjenkjenner et postnummer som starter med `C`, `E`, `L` eller `R` og slutter på `LV` som Latvijas Pasts med én gang når kontrollsifferet stemmer. For andre gyldige numre som slutter på `LV`, som `VV482917367LV`, spør Peek både Latvijas Pasts og [Chronopost](carrier:chronopost) samtidig og viser «Latvijas Pasts has this parcel.» når den kjenner nummeret, eller «Not found at … yet. Peek will keep checking after you add it.» Med feil kontrollsiffer spørres ikke Latvijas Pasts, og manuelt valg hjelper ikke (Peek sier at det «doesn’t issue numbers like this one»): kontroller nummeret med avsenderen. En `mans.pasts.lv/track`-lenke med nummeret i peker alltid til Latvijas Pasts. Søk etter «Latvian Post» i velgeren finner den også. Hvis Latvijas Pasts ikke kjenner nummeret ennå, viser en pakke registrert under den «Waiting for Latvijas Pasts» og Peek fortsetter å sjekke. Hvis Latvijas Pasts fortsatt ikke kjenner det to dager senere og ingenting annet har svart, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes.

En sending fra utlandet følges først hos det utenlandske postvesenet. Når det postvesenet sier at sendingen skal til Latvia (eller ikke oppgir noe destinasjonsland og du er i Latvia), spør Peek også Latvijas Pasts med samme nummer og bytter dit når det dukker opp en fersk skanning; den tidligere historikken beholdes. For å følge den hos Latvijas Pasts fra starten, velg «Latvijas Pasts» med «Change» når du legger den til, eller «Change carrier» på en allerede lagt til pakke.

Tidspunktene fra Latvijas Pasts har ingen tidssone: Peek leser dem etter klokken på stedet for skanningen — latvisk tid for latviske postkontorer — og viser Latvijas Pasts’ egen historikk. Statusene beholder Latvijas Pasts’ engelske ordlyd, inkludert `Item delivered`. Peek kan vise postkontoret der en sending venter og varsle deg når statusen endres. Den gir ingen forventet ankomstdag og ingen vekt. Mens du har pakken åpen i Peek, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt; på dagen da Latvijas Pasts leverer pakken ut til levering, hvert 2. minutt fra kl. 06:00 etter klokken på skanningsstedet (latvisk tid i Latvia) så lenge Latvijas Pasts’ egen sporing svarer. Ellers sjekker den hver time. Etter 12 timer med kun «Label created» eller «Received by carrier», eller to dager uten nytt, sjekker den hver time, og hver 6. time etter syv dager på «Label created». Når Latvijas Pasts’ sporing ikke svarer og Peek følger pakken gjennom sporingstjenester alene, sjekker den hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på dagen da pakken er ute til levering. Når en annen transportør overtar leveringen, følger Peek tempoet til den leverende transportøren. Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering.

Når den nyeste skanningen er fire dager gammel og pakken fortsatt står på «Label created», «Received by carrier» eller «In transit», merker Peek den med dagen for den skanningen, for eksempel «No tracking update since Mon 12 Oct». Pakkesiden sier da «Parcels often go quiet on long flights, at customs or over a weekend.», med lenken «Get help from Latvijas Pasts» til Latvijas Pasts’ kundeservice. Etter tre uker uten ny skanning sier den «Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.» En sending som fortsatt står på «Label created», får ingen av disse meldingene: Peek sier da «The sender hasn’t handed it to Latvijas Pasts yet.»

Peek kan varsle deg ved «Every scan», «Important steps» eller «Delivery only».

## Spørsmål om sporing av Latvijas Pasts

### Hva er Latvijas Pasts?

Det er Latvias statseide nasjonale postvesen, som tilbyr post-, logistikk- og finanstjenester i Latvia og utlandet. Nettstedet er `pasts.lv`.

### Er Unisend det samme som Latvijas Pasts?

Nei. Unisend er pakkemerket til Lietuvos paštas, Litauens postvesen. De to driver et felles nettverk av pakkebokser, slik at kunder hos Latvijas Pasts kan sende til Unisend-pakkebokser i Litauen og Estland.

### Kan jeg spore en internasjonal sending med Latvijas Pasts?

Ja, hvis den ble sendt med sporing. `mans.pasts.lv/track` viser også skanningene den får fra posten i utlandet, med landet i stedet for et postkontor. Når sendingen er i utlandet leverer mottakerlandets postvesen den; sporingens knapp «International Tracking» leder til en tredjepartsside.

### Har vanlig post fra Latvia et sporingsnummer?

Ikke alltid. Simple- og Economy-sendinger registreres ikke og kan derfor ikke spores; rekommanderte, sporbare, pakke- og EMS-sendinger kan spores.

### Hvor lenge oppbevarer Latvijas Pasts en pakke i en pakkeboks?

Opptil syv dager fra ankomst, med den sekssifrede koden sendt på nytt på tredje dag og en påminnelse før fristen. Hvis den ikke hentes, sendes den tilbake til avsender — eller flyttes til nærmeste Customer Service Location i 30 dager dersom sendingen har lengre lagringstid.

:::sources
- [Latvijas Pasts: Customer support](https://pasts.lv/en/client-support) – nummerbokstaver per tjeneste, ingen erstatning for Simple-sendinger, sporings-FAQ, internasjonal etterlysning gebyrbelagt innen én måned og gratis etter 30 dager, åpningstider, telefon, klageskjema
- [Latvijas Pasts: Contacts](https://pasts.lv/en/about-us/contacts) – telefon, e-post, åpningstider
- [Latvijas Pasts: Receive a parcel](https://pasts.lv/en/private-person/receive-parcel) – mottaksformer, fullmakt
- [Latvijas Pasts: Receive by courier](https://pasts.lv/en/private-person/receive-parcel/receive-by-courier) – bud-SMS, tre forsøk, lagring, Main Post Office, Postman at home
- [Latvijas Pasts: Receive item in a parcel locker](https://pasts.lv/en/useful/receiving-items-private/receive-in-parcel-locker) – pakkeboks-SMS, syv dager, påminnelse, 30 kg og 38 × 38 × 58 cm, favorittpakkeboks
- [Latvijas Pasts: Delivery to address](https://pasts.lv/en/useful/receiving-items-private/delivery-to-address) – andre melding etter 5 dager, retur etter 30 dager, EMS-melding og ny levering, ufullstendig navn på sendinger fra utenlandske nettbutikker
- [Latvijas Pasts: Receive at a Customer Centre](https://pasts.lv/en/private-person/receive-parcel/receive-at-customer-centre) – meldinger, ID, førerkort opptil €150, henting uten melding, hjemlevering mot gebyr
- [Latvijas Pasts: Shipment redirection](https://pasts.lv/en/services/private-person/receiving/redirection-of-shipments) – omdirigeringslenke, alternativer, priser, unntak
- [Latvijas Pasts: Lost or damaged parcel locker shipments](https://pasts.lv/en/services/private-person/shipment-management/lost-or-damaged-parcel-locker-shipments) – avsenderreklamasjoner, innhold, verdi og dokumentasjon, én måneds behandling
- [Latvijas Pasts: Damaged shipment](https://pasts.lv/en/useful/faulty-shipment) – kontroll av innhold med budet, krav til avsender
- [Latvijas Pasts: Pakomātu pakalpojumu noteikumi](https://pasts.lv/media/789/download/Pakomatu_noteikumi.pdf) – sekssifret kode, e-post, kode sendt på nytt på tredje dag, syv dager i pakkeboks, deretter tilbake til avsender eller 30 dager på Customer Service Location, +371 67008001, retting av telefonnummer, Unisend-pakkebokser i Litauen og Estland
- [Latvijas Pasts: Pasargā sevi no krāpniekiem](https://pasts.lv/pasarga-sevi-no-krapniekiem) – advarsel mot falske SMS-er og e-poster
- [Latvijas Pasts: Mans pasts, track shipment](https://mans.pasts.lv/track?locale=en-GB) – engelsk sporing, fremdriftslinje, statusformuleringer, ikke-funnet-svar, International Tracking-knapp
- [Latvijas Pasts: About us](https://pasts.lv/en/about-us/par-pastu) – statseid nasjonalt postvesen, tjenester
- [Latvijas Pasts: Latvijas Pasts and UNISEND launch their joint parcel locker network](https://pasts.lv/en/news/latvijas-pasts-and-unisend-launch-their-joint-parcel-locker-network) – Unisend er merket til Lietuvos paštas, felles pakkebokser
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser og viser, statusformuleringer og betydning, feil-nummer-svar, direkte gjenkjente numre, avviste numre, overføring til Latvijas Pasts fra utenlandsk postvesen
:::
