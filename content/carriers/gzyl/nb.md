---
title: GZYL sporing: YL…YQ-numre, skanninger og hvem du spør
description: Spor en GZYL-pakke (广州云链, Guangzhou Yunlian): YL…YQ-numre, betydning av skanninger, forhåndsskrevne Delivered-trinn, Swiss Post og kontakt.
slug: gzyl-sporing
published: 2026-11-29
updated: 2026-11-29
---

GZYL (广州云链, Guangzhou Yunlian, 广州云链货运代理有限公司) er en speditør i Guangzhou med fraktbrev på formen `YL`, ti sifre og `YQ`. Lim inn `YL…YQ`-nummeret ditt i feltet ovenfor for å spore det på engelsk og filtrere bort forhåndsplanlagte anslag: GZYLs sporing (lenket fra yunlianhouyun.com) kan skrive hele tidslinjen for en pakke på forhånd, så en `Delivered`-linje der er ikke alltid en ekte leveringsskanning.

## GZYL sporingsnummer: slik ser det ut

GZYLs fraktbrev består av YL, ti sifre og YQ, til sammen 14 tegn. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `YL0000000000YQ` | YL, ti sifre og YQ: formatet til GZYLs fraktbrev. Peek sjekker det mot GZYLs sporing. |
| `YL7380000000YQ` | YL738, sju sifre og YQ: ut fra dette formatet oppgir Peek GZYL med én gang. |
| `YL000000000YQ` | Bare ni sifre: ikke GZYLs format. Sjekk om et siffer mangler. |
| `GZXH0000000000YQ` | GZXH, ti sifre og YQ: Xinghe Freight (星和货运), en annen speditør. Sporingen går via GZYLs sporing, med GZYLs ordlyd. |
| `JXCAA0000000000YQ` | Slutter også på YQ, slik mange kinesiske speditørers numre gjør, men starter med JXC: et [Juxi Express](carrier:juxi-express)-nummer. |

Mellomrom og små bokstaver spiller ingen rolle når du limer nummeret inn i Peek.

**Hvor du finner det.** Selgeren bestiller pakken hos GZYL og sender nummeret videre. Finner du det ikke, se [hvordan finne sporingsnummeret ditt](guide:find-tracking-number).

## GZYL sporingsstatuser forklart

GZYL skriver sine egne trinn på engelsk, skrivefeil inkludert. I rekkefølgen en pakke får dem:

| GZYL sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Order information received` | Selgeren har sendt ordredetaljene til GZYL. GZYL har ikke pakken ennå. | «Label created» |
| `Arrive at the cross border receiving point` | GZYL har pakken: første skanning i dets hender. | «Received by carrier» |
| `Goods leave the operation center` | Pakken har forlatt GZYLs driftssenter. | «In transit» |
| `Arrive at the international airport` | På flyplassen, venter på flyet sitt. | «In transit» |
| `Departing from the airport` | Flyet har lettet. | «In transit» |
| `Item arrives at destination airport` | Landet i landet ditt. | «In transit» |
| `local carrier Agent Import customs clearance` | En agent i landet ditt fortoller pakken ved innførsel. | «At customs» |
| `The import customs keep it for inspection` | Tollen i landet ditt kontrollerer pakken. | «At customs» |
| `Customs clearance completed` | Gjennom tollen og videre på vei. | «In transit» |
| `Internationaliy Package received at processing center` | Et behandlingssenter i landet ditt har tatt imot den fortollede pakken. Det er ikke en ny innlevering. | «In transit» |
| `Leave the email processing center` | Pakken har forlatt det behandlingssenteret. | «In transit» |
| `Arrival sorting, distribution center` | Ved et distribusjonssenter i landet ditt, med bynavnet etter teksten. | «In transit» |
| `Leaving the sorting center` | Forlater et sorteringssenter, med bynavnet. | «In transit» |
| `Package is on the way` | Videre underveis i landet ditt, med en by. Det betyr ikke at pakken er ute til levering. | «In transit» |
| `Delivered` | Leveringen, med byen. Det kan være en plan og ikke en skanning: se nedenfor. | «Delivered», med en merknad, med mindre Peek holder den tilbake (nedenfor) |

**Via USA.** En pakke kan også vise `Los Angeles Processing Center has received it`, med en by i parentes bak: et behandlingssenter i USA har mottatt den på vei til mottakerlandet. Peek viser «In transit».

**En linje på kinesisk.** For en ordre uten skanninger ennå skriver plattformen bak GZYLs sporing av seg selv `货物电子信息已经收到`: «varens elektroniske opplysninger er mottatt». Selgeren har opprettet ordren, men ingen har skannet pakken. Peek viser linjen på kinesisk under «Label created».

**Via China Post.** En pakke kan også vise `广州处理中心已收寄`, med byen i parentes bak: China Posts innlevering på behandlingssenteret i Guangzhou, som GZYL videreformidler på kinesisk. På Xinghe Freights numre er `香港处理中心已收寄` den samme innleveringen på behandlingssenteret i Hongkong. Peek viser begge linjene på kinesisk under «Received by carrier».

**Tidspunkter.** Alle klokkeslett på GZYLs sporing følger Beijing-tid, også trinn i landet ditt, uten oppgitt tidssone. Om vinteren tilsvarer 20:00 der kl. 12 i London og kl. 7 i New York.

**Trinn skrevet på forhånd.** GZYL kan skrive hele pakkens tidslinje på forhånd, fra henting til siste trinn i landet ditt, lenge før tidspunktene som vises, og sporingen viser hvert trinn når tiden kommer. Et slikt trinn er en plan, ikke en skanning av pakken din. [Meiteshun](carrier:mtscn), på samme sporingsplattform, gjør det samme. GZYLs plan ender så i et `Delivered` som plattformen legger til i en kveldskjøring på den viste dagen: datert dagen etter siste planlagte trinn, i arbeidstid i Beijing, uansett hvilket land du bor i. Sporingstjenester som kopierer GZYLs data kan også vise disse trinnene, så et `Delivered` på GZYLs sporing eller hos en sporingstjeneste beviser ikke at pakken har kommet frem.

## Hvem leverer GZYL-pakker

Peek vet ikke hvem som leverer GZYL-pakker i USA, Storbritannia, Irland, Canada eller Australia: GZYLs trinn i landet ditt nevner intet selskap. Det eneste leveringsselskapet Peek kan overføre en GZYL-pakke til, er [Swiss Post](carrier:swiss-post) i Sveits og Liechtenstein.

Peek fant ingen leveringstider fra GZYL og ingen regler for leveringsforsøk, hentesteder eller lagringstid: dette avgjøres av det lokale leveringsselskapet. På GZYLs sporingsside kan du se i kolonnen 渠道转单号 (overføringsnummer) og i 跟踪号码 (sporingsnummer) når den viser noe annet enn YL…YQ-nummeret ditt: ett av dem kan være leveringsselskapets nummer, som du kan legge inn i Peek som en egen pakke. Står det ingenting der, spør selgeren hvilket selskap som leverer ordren og be om sporingsnummeret.

## GZYL-pakke kommer ikke frem eller sporingen står stille

**Bare `Order information received` eller `货物电子信息已经收到`.** Selgeren har opprettet ordren, men GZYL har ikke skannet pakken. Hvis det ikke skjer noe etter noen dager, spør selgeren om den faktisk er sendt.

**Står fast i tollen.** Hvis du blir bedt om å betale importavgifter, se [pakker holdt i tollen](guide:customs). I Irland kommer det siden 1. november 2026 et EU-håndteringsgebyr på €2 per varetype (to like teller som én), uansett pakkens verdi, i tillegg til tollen; hvis butikken ikke krevde inn begge ved kjøpet, kan leveringsselskapet kreve dem før utlevering. Blir pakken liggende i dagevis, si fra til selgeren.

**GZYLs sporing eller en sporingstjeneste viser mer enn Peek.** Peek holder tilbake trinn som er skrevet før klokkeslettet de viser, det `Delivered` som avslutter GZYLs plan, samt trinn datert etter siste sjekk (nedenfor), så de ekstra trinnene kan være GZYLs plan og ikke skanninger. Et forhåndsskrevet GZYL-trinn regnes aldri som en skanning: det endrer verken status eller forventet dato og sender intet varsel. Når Peek har holdt tilbake forhåndsskrevne trinn fra GZYL, åpner sporingshistorikken med én linje til pakken er levert eller returnert: «GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.» «Show them» rett etter viser disse trinnene i grått, nyeste først, hvert med dagen GZYL oppga: «Predicted for Mon 12 Oct» så lenge dagen ikke er kommet ennå, «Written in advance for Mon 12 Oct» når den er passert. Er ett av dem en levering der tiden er inne, og ingen skanning sier at pakken er levert eller returnert, legger Peek til under statusen: «GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.» Følg leveringsanslaget butikken ga, og kontakt selgeren når det er passert. Mer i [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating) og [sporing av pakke fra Kina](guide:tracking-from-china).

**`Delivered`, men ingenting kom.** Trinnet kan være en del av GZYLs plan og ikke en skanning. Med mindre Swiss Post leverer pakken, opplyser Peek om det under «Delivered»: «GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL.» Gi selgeren beskjed om at pakken ikke har kommet, og spør hvilket selskap som leverer den og om nummeret. Mer i [levert men ikke mottatt](guide:delivered-not-received).

**Ingenting funnet.** For et nummer den ikke kjenner, viser GZYLs sporing ett resultat med nummeret ditt under 参考号 (referanse) og alle andre felter tomme. Peek tolker svaret som ikke funnet: det viser «Waiting for GZYL», og to dager senere «Check the tracking number». Sammenlign nummeret med meldingen fra selgeren.

**Mistet eller returnert.** Selgeren bestilte pakken hos GZYL, så be selgeren eller markedsplassen om refusjon eller en ny pakke. Se [mistede pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## GZYL kontaktnummer og kundeservice

Slik det ble lest 10. november 2026, viser kontaktsiden (联系我们) på GZYLs nettsted på kinesisk en døgnåpen telefonlinje (全国24小时服务热线), en WeChat-konto og en ettersalgs-QQ-konto (售后QQ), men ingenting for mottakere: disse kanalene betjener GZYLs kunder, altså selgerne. Selgeren bestilte pakken og er den du bør spørre om ordren, og markedsplassen hvis selgeren ikke svarer.

## Spor en GZYL-pakke med Peek

[Peek](/) oppgir GZYL med én gang for et nummer som starter med YL738, sju sifre til og YQ («Detected carrier»). Andre numre med YL, ti sifre og YQ er bare et svakt treff. Lim inn ditt likevel: Peek følger over 5 500 transportører. Mens du legger det til, spør Peek GZYLs sporing («Checking tracking services…») og viser «GZYL has this parcel.» når sporingen returnerer et treff for nummeret — også det tomme resultatet den viser for et ukjent nummer. Trykk ellers «Change» og velg GZYL under «Fits this number» (å skrive 广州云链 finner det også), eller bruk «Change carrier» på en pakke du allerede har lagt til. En selgers referanse virker også, men først når du selv velger GZYL: trykk «Change» (eller «Change carrier») og søk etter GZYL. Peek viser da ordrens eget nummer merket «GZYL tracks this as». Peek fjerner imidlertid bindestreker, så en referanse med bindestreker blir ikke funnet: be selgeren om YL…YQ-nummeret.

Peek leser GZYLs egen sporing og viser status, hvert trinn med sted og mottakerlandet når GZYLs oppføring oppgir det. Klokkeslett leses i Beijing-tid og vises i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med «Times are in your time zone:» og navnet på den. Peek utelater navn, adresse, postnumre, vekt, avgifter, signatur og leveringsbevis som GZYLs oppføring kan inneholde, og viser ingen forventet leveringsdato: GZYL oppgir ingen.

Peek holder tilbake ethvert trinn skrevet mer enn tolv timer før tidspunktet det viser, ethvert trinn skrevet i samme sekund som et trinn skrevet mer enn en halv time før sitt tidspunkt bortsett fra ordrens registrering, og ethvert trinn datert etter sjekktidspunktet i Beijing-tid. På en ordre med forhåndsskrevne trinn holdes også `Delivered` tilbake, selv om det ble skrevet på selve dagen. Når sporingens datagrensesnitt ikke har trinn for et nummer, leser Peek GZYLs sporingsside i stedet; den siden viser ikke når et trinn ble skrevet, så der holder Peek tilbake ethvert `Delivered`. Det bygger på trinnene det beholder, ikke på oppføringens sammendragsstatus. En ordre der alle trinn holdes tilbake, har ennå ingen sporingshistorikk i Peek. Peek viser da «Waiting for GZYL» uten å be deg sjekke nummeret: det regner forhåndsskrevne trinn som at GZYL har ordren, slik det også gjør for en forsendelse GZYL viser uten skanning ennå, og fortsetter å spørre GZYLs sporing. Peek setter også til side sporingstjenestenes kopier av trinnene det holder tilbake som GZYLs plan, inklusive `Delivered`, selv når det beholder andre trinn fra ordren. Når GZYLs sporing ikke kan nås, spør Peek likevel sporingstjenester i stedet, og deres kopier kan inneholde trinn GZYL skrev på forhånd.

Bortsett fra overlevering til Swiss Post blir Peek hos GZYL: hvis selgeren gir deg leveringsselskapets nummer, legg det inn som en egen pakke. Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt den dagen en pakke viser «Out for delivery» (fra kl. 6 lokal tid eller, når transportøren oppgir et tidsrom, fra en halvtime før det åpner), mens GZYLs eller Swiss Posts egen sporing svarer — selv om ingen av GZYL-trinnene Peek kjenner gir den statusen. Ellers sjekker det hver time. Gjennom sporingstjenester skjer det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen på samme vilkår. Når Swiss Post har overtatt, følger Peek dets tempo. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det kan varsle deg om hver skanning, bare viktige trinn eller bare levering: «Important steps» dekker GZYLs to tolltrinn og `Delivered`, ikke flyvninger eller sortering. Peek kan ikke kontakte GZYL eller selgeren for deg.

## Spørsmål om GZYL sporing

### Hva er GZYL (广州云链)?

GZYL er 广州云链货运代理有限公司 (Guangzhou Yunlian), en speditør i Guangzhou i Kina med et kinesiskspråklig nettsted på yunlianhouyun.com. Fraktbrevene bruker 14-tegnsformatet `YL`, ti sifre og `YQ`.

### Er hvert YL…YQ-sporingsnummer fra GZYL?

Ikke automatisk. `YL`, ti sifre og `YQ` er GZYLs oppsett — Peek oppgir GZYL umiddelbart for `YL738…YQ`-numre og sjekker GZYLs sporing for andre `YL…YQ`-koder. Ni eller elleve sifre passer ikke GZYL, og `GZXH…YQ` tilhører Xinghe Freight.

### Hvorfor viser GZYL «Delivered» når ingenting har kommet?

GZYL skriver ofte mye av en pakkes tidslinje på forhånd og legger til `Delivered` etter en fast plan, ikke ut fra en lokal leveringsskanning. Peek holder forutsagte trinn tilbake og gjør oppmerksom på at GZYL viser anslag, ikke ekte skanninger — gi selgeren beskjed om at ingenting har kommet, og spør hvilket selskap som leverer den.

### Hvem leverer GZYL-pakker i mitt land?

GZYLs skanninger nevner aldri det lokale leveringsselskapet (bare i Sveits og Liechtenstein kan Peek overlevere en pakke til Swiss Post). Sjekk 渠道转单号 (overføringsnummer) på GZYLs side, eller spør selgeren om lokal transportør og dens sporingsnummer.

### Hvordan kontakter jeg GZYL om en mistet eller forsinket pakke?

Kontakt selgeren eller markedsplassen først. Selv om yunlianhouyun.com oppgir en kinesisk døgnåpen linje, WeChat og ettersalgs-QQ for bedriftskunder (selgere), publiserer GZYL ingen støttekanal for mottakere.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – firmanavn, kinesisk side, pakkesøk (小包查询) på GZYLs sporing
- [广州云链货运代理有限公司 (GZYL): 联系我们 (contact)](http://yunlianhouyun.com/contact.html) – telefonlinje, WeChat og ettersalgs-QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 per varetype i Irland fra 1. november 2026, uansett verdi, i tillegg til tollen på €3, ved utsjekk eller før levering
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – firma- og aliasnavn, sporingen på ren serveradresse, YL…YQ-nummerformater, YL738 navngitt straks og øvrige som svakt treff, Xinghe Freight på GZYLs sporing, søk på nummer eller referanse med bindestreker, trinnordlyder og stadier, plattformens kinesiske linje, byer bak ordlyder, Beijing-tid, forhåndsskrevet tidslinje, svar ved ukjent nummer, sporingssidens kolonner for overførings- og sporingsnummer, Swiss Post som eneste overlevering, hva Peek viser, holder tilbake og utelater
:::
