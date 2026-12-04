---
title: Spor HuaHan Logistics: HHW…YQ-numre og hvem som leverer
description: Spor en HuaHan Logistics (华翰物流)-pakke fra Kina: hvordan et HHW…YQ-nummer ser ut, hva skanningene betyr og hvordan du finner lokal transportør.
slug: huahan-sporing
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, også HuaHan Express eller 华翰速递) er en kinesisk transportør som flyr pakker ut av Kina og overleverer dem til en lokal transportør i mottakerlandet, som leverer dem. Hvis en butikk sendte bestillingen din med HuaHan, se etter et nummer som begynner med HHW og slutter med YQ, og lim det inn i feltet ovenfor. HuaHans egen sporer finnes på nettstedet hh-exp.cn og kan navngi transportøren som leverer nær deg, sammen med den transportørens nummer for pakken din.

## HuaHan sporingsnummer: slik ser det ut

Peek kjenner HuaHans fraktbrev som HHW, to bokstaver, ti sifre og YQ — 17 tegn i alt. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, to bokstaver, ti sifre og YQ: et HuaHan-fraktbrev. |
| `HHWCN482910573YQ` | Bare ni sifre: ikke HuaHans oppsett. Sjekk om det mangler et siffer. |
| `WNBAA4829105736YQ` | Slutter også på YQ, men åpner med WNB: et nummer fra [WanbExpress](carrier:wanbexpress). |
| `JXCAA4829105736YQ` | JXC foran: et nummer fra [Juxi Express](carrier:juxi-express). |

Mange kinesiske speditører avslutter fraktbrevene sine med YQ, hver med sine egne bokstaver foran: HHW er det som kjennetegner HuaHan, og ingen annen transportør i Peeks katalog bruker det. Mellomrom, bindestreker og små bokstaver spiller ingen rolle når du limer nummeret inn i Peek.

**Hvor du finner det.** Butikken oppgir nummeret i forsendelses-e-posten eller på ordresiden din. Finner du det ikke, se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

**Et annet nummer.** HuaHans sporer kan også vise den lokale transportørens eget nummer for pakken. HuaHan legger av og til på et suffiks etter en understrek som transportørens nummer ikke har: utelat det når du slår opp nummeret på den transportørens side.

## Sporingsstatuser hos HuaHan forklart

HuaHans sporer lister hver skanning med tidspunkt, ordlyd og sted, nyeste først. Dens egne skanninger er på engelsk, noen med kinesisk først. Her er de i rekkefølgen Peeks kode lister dem:

| HuaHan skriver | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Butikken har sendt pakkens detaljer til HuaHan. HuaHan har ikke pakken ennå. | «Label created» |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHans senter i Kina har pakken: i historikkene Peeks kode har, i Shenzhen. | «Received by carrier» |
| `快件操作完成 Shipment departed from facility` | Behandlet og på vei ut av det senteret. | «In transit» |
| `Transfer to Origin airport` | På vei til flyplassen. | «In transit» |
| `Export customs clearance completed` | Eksporttollen på vei ut er ferdig. Ikke ditt lands toll. | «In transit» |
| `Departed from airport of Origin` | Flyet har lettet. | «In transit» |
| `Import Customs clearance started` | Tollen i mottakerlandet har den. | «At customs» |
| `Arrived at destination airport` | Flyet har landet i mottakerlandet. | «In transit» |
| `Import Customs clearance completed` | Importtollen har sluppet den gjennom. | «In transit» |
| `Has been given to local carrier` | HuaHan har overlevert den til transportøren som leverer. Den transportørens egne linjer følger. | «In transit» |

**Den lokale transportørens linjer.** Etter overleveringen formidler HuaHans sporer den lokale transportørens skanninger. Peek leser dem etter HuaHans kode for trinnet, der det finnes en, eller etter ordlyden. Ordlyder Peeks kode har møtt og tilskriver den transportøren:

| Etter overleveringen | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Den lokale transportøren har pakken. | «In transit» |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | På den lokale transportørens lager eller sorteringssenter, eller fortsatt der. | «In transit» |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | På den lokale transportørens hub i Ungarn, deretter på vei mellom hubene dens. | «In transit» |
| `In Transit, Picked Up` (fulgt av DPDs tyske `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | På DPDs leveringsdepot: ankomstskanningen der, ikke en henting hos deg, deretter en skanning for hver dag pakken venter der. | «In transit» |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Ute på leveringsrunden. | «Out for delivery» |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Ute på leveringsrunden, med ordene til [Sameday](carrier:sameday), et budfirma i Romania og Bulgaria. | «Out for delivery» |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD forsøkte å levere den uten å lykkes. Med den lengre linjen går pakken videre til en pakkeshop. | «Delivery attempted» |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Etter det forsøket har DPD lagt pakken på et hentested slik at du kan hente den. | «Ready for pickup» |
| `The parcel has been successfully delivered.` | Levert. | «Delivered» |

HuaHan legger den lokale transportørens skanninger for utlevering, hentested og levering under egne koder, og Peek viser dem som «Out for delivery», «Ready for pickup» eller «Delivered», med mindre ordene navngir et annet trinn: HuaHan legger også USPS' avgang fra et distribusjonssenter under sin utleveringskode.

**To linjer som forvirrer folk.** `We will pick up your parcel from the sender soon.` kan dukke opp tidlig, før HuaHan engang har mottatt pakken i Kina: det er den lokale transportørens varsel om at den har fått beskjed om pakken, ikke en henting hos deg. Peek viser «Label created». `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` er den transportørens merknad om en omdirigering du ba om, også skrevet mens pakken fortsatt er i Kina. Den flytter ingenting, og Peek gir den ingen egen status.

**Data, ikke skanninger.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, noen ganger uten punktum, er DHLs registrering av pakkens data for siste etappe, formidlet før HuaHan har pakken i Kina eller etter at den har forlatt landet. `货物电子信息已经收到` (varens elektroniske data mottatt) på kinesisk er ordrens data og kan komme etter at HuaHan har pakken. Ingen av dem er en bevegelse: Peek viser «Label created» eller beholder statusen pakken allerede hadde.

**Én skanning, to linjer.** HuaHans sporer kan liste en av den lokale transportørens skanninger to ganger samtidig: med den transportørens ord og sted, og uten sted i HuaHans generelle ord som `Delivered, Parcel was delivered successfully`. Peek beholder linjen med stedet.

**Med post.** HuaHan kan også sende en pakke gjennom China Post. Sporeren videreformidler da China Posts skanninger på kinesisk med kontoret i 【】, og senere mottakerlandets posts skanninger slik China Post kopierer dem. Peek viser dem på kinesisk slik HuaHan videreformidler dem:

| HuaHan videreformidler | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post har fått pakken fra HuaHan: herfra går den med post. | «In transit» |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sortert ved, ankommet til eller forlatt et China Post-kontor i Kina, navngitt i 【】. | «In transit» |
| `送交出口海关` | Overlevert til eksporttollen i Kina. Ikke ditt lands toll. | «At customs» |
| `出口海关/放行` | Eksporttollen har frigitt den. | «In transit» |
| `已交承运商运输` | Overlevert til flyselskapet som flyr den til utlandet. | «In transit» |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Ankommet til mottakerlandet, postens behandlingssenter eller et transittkontor underveis. | «In transit» |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Tilbakeholdt for ditt lands importtoll; i parentes står det at den venter på fremleggelse for grense- eller sikkerhetsmyndighetene. | «At customs» |
| `境外进口互换局留存`, `送交境外进口海关` | Holdt ved mottakerpostens utvekslingskontor, deretter overlevert til importtollen. | «At customs» |
| `寄达地海关允许进口（无需缴税）` | Importtollen har sluppet den inn uten toll å betale. | «In transit» |
| `离开【…】处理中心`, `已到达【…】投递局` | Forlatt behandlingssenteret i landet navngitt i 【】, deretter ankommet til utleveringskontoret. | «In transit» |

**Gjennom Landmark Global.** For enkelte pakker videresender HuaHans sporer linjene fra [Landmark Global](carrier:landmark-global) på engelsk. De første to kommer før HuaHan har pakken i Kina; de øvrige følger Landmark Globals overlevering til [bpost](carrier:bpost)s nettverk, som leverer:

| HuaHan videresender | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipment Data Uploaded` | Landmark Globals registrering av avsenderens data. Ikke en bevegelse. | «Label created» |
| `Processed` | Landmark Globals behandling i samme minutt som den registreringen. Ikke en mottakelse av pakken: et varsel, og Peek beholder trinnet før det. | Trinnet før |
| `Incoming scan at facility` | Et depot har pakken etter overleveringen til bposts nettverk. | «In transit» |
| `Outgoing scan at facility` | Den har forlatt det depotet. Leveringsrunden kan fortsatt være dager unna. | «In transit» |
| `Out for delivery (On the way)` | Ute på leveringsrunden. | «Out for delivery» |
| `Delivery attempt (Delivery not possible)` | En leveringsrunde som ikke fikk den levert. | «Delivery attempted» |

HuaHan legger `Outgoing scan at facility` under sin kode for utlevering, men ordene navngir avgang fra et depot, så Peek viser «In transit».

## Hvem leverer HuaHan-pakker

Etter `Has been given to local carrier` leverer en transportør i mottakerlandet pakken, og HuaHans sporer kan navngi den og gi nummeret dens.

**Hva Peeks kode viser.** Én HuaHan-historikk viser Sameday som leverende: utleveringslinjen peker til SAMEDAY-appen. Peeks kode forventer også [USPS](carrier:usps)-numre fra HuaHan: når HuaHan gir USPS' lange etikettstrekkode, beholder Peek USPS' eget sporingsnummer derfra. [DHL](carrier:dhl) er booket for siste etappe på enkelte pakker: datalinjen sitert ovenfor er dens registrering av avsenderens data. DPD leverer noen: dens depotskanninger som `In Transit, Scanned By DPD At parcel delivery centre.` står i tabellen ovenfor. [CTT Express](carrier:ctt-express) meldes til siste etappe på andre: HuaHans sporer formidler meldingen `Pendiente de recepción en CTT Express` («venter på mottak hos CTT Express») minutter etter HuaHans ankomstskanning i Kina, etter Madrid-tid, og Peek viser «Label created». Andre går gjennom [Landmark Global](carrier:landmark-global): HuaHans sporer videresender linjene fra registreringen av avsenderens data til leveringsrunden, og etter Landmark Globals overlevering leverer bposts nettverk (se «Gjennom Landmark Global» ovenfor). Utover disse knytter ikke koden noen transportør til noe land: Peek går etter den HuaHan navngir for pakken din.

**Leveringsforsøk og henting.** Forsøk, hentelapper samt hvor og hvor lenge en pakke venter etter en mislykket levering, følger den lokale transportørens regler: spør den transportøren med nummeret dens for å endre leveringen. Se [mislykket levering](guide:missed-delivery) og [uavhentede pakker](guide:uncollected-parcel).

**Toll i EU.** Varer kjøpt på nett utenfor EU har en toll på €3 per varetype på pakker med verdi opptil €150 siden 1. juli 2026 og et EU-håndteringsgebyr på €2 per varetype uansett verdi siden 1. november 2026. En varetype er varer med samme tollklassifisering, beskrivelse og, der det kreves, opprinnelse. Peek kunne ikke sjekke om HuaHan krever disse fra selgeren på forhånd: spør butikken om prisen din inkluderte dem. Andre steder avhenger det du skylder av landet ditt. Se [pakker holdt i tollen](guide:customs).

## HuaHan-pakke kommer ikke frem eller sporingen står fast

**Nummer ikke funnet.** Når HuaHan ikke har noen registrering for nummeret, svarer sporeren 没有找到记录 («ingen registrering funnet»), og Peek viser «Waiting for HuaHan Logistics» og fortsetter å sjekke. Hvis HuaHan fremdeles ikke kjenner nummeret to dager senere og ingenting annet har svart for det, viser Peek «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.». Sjekk nummeret mot selgerens melding tegn for tegn: HHW, to bokstaver, ti sifre, YQ. Hvis ingenting dukker opp etter noen dager, spør selgeren om pakken virkelig ble sendt.

**Står fast på `Shipment information received`.** Butikken har bestilt forsendelsen, men HuaHan har ikke skannet pakken ennå. Spør butikken når den leverte pakken fra seg.

**Står fast på `Import Customs clearance started`.** Tollen i landet ditt har pakken. Hvis du blir bedt om å betale importavgifter, se [pakker holdt i tollen](guide:customs); hvis den blir der lenge, si fra til selgeren.

**Ingenting etter `Has been given to local carrier`.** Den lokale transportøren har pakken, og dens egen sporing kan ligge foran HuaHans. Finn navnet og nummeret dens på HuaHans sporer, eller på Peeks pakkekort når Peek kjenner den transportøren, eller spør selgeren hvilken transportør som leverer.

**Ingen oppdatering på dager.** Når en pakke som fremdeles er underveis ikke har hatt noen ny skanning på fire dager, merker Peek den med dagen for siste skanning («No tracking update since Mon 12 Oct») og bemerker at pakker ofte er stille på lange flyvninger, i tollen eller over en helg; etter tre uker uten noe nytt sier den at du bør spørre selgeren i stedet. Se [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating) og [sporing av pakker fra Kina](guide:tracking-from-china).

**Levert, men ingenting kom.** Sjekk hvor den ble lagt og spør naboer, deretter den lokale transportøren og selgeren. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller returnert.** Selgeren bestilte pakken hos HuaHan, så det er selgeren eller markedsplassen du skal be om refusjon eller en ny pakke. Se [tapte pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## HuaHan kontaktnummer og kundeservice

På nettstedet sitt ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) oppgir HuaHan en hotline i **Kina**, `400-015-6080`, uten publiserte åpningstider, samt hovedkontoret i Shenzhen; den oppgir ingen støtte-e-post for mottakere. Selgeren bestilte pakken hos HuaHan og er den du bør spørre om bestillingen din, samt markedsplassen hvis selgeren ikke svarer. For selve leveringen spør du den lokale transportøren.

## Spor en HuaHan-pakke med Peek

[Peek](/) navngir HuaHan Logistics med en gang ut fra et HHW…YQ-nummer («Detected carrier») og spør HuaHans sporer kun med det hele nummeret: verken konto, postnummer eller telefonnummer trengs. For et ordrenummer ber du selgeren om HHW…YQ-fraktbrevet. Hvis alt du har er den lokale transportørens nummer, lim inn det i stedet: Peek følger mer enn 4 500 transportører.

Peek viser status, hver skanning med sitt sted og mottakerlandet fra HuaHans registrering. HuaHans sporer skriver ut tider uten tidssone. Peek leser HuaHans egne skanninger etter klokken på stedet deres eller etappen pakken var på: Beijing-tid i Kina. Den lokale transportørens skanninger etter `Has been given to local carrier` leses etter ditt lands klokke når landet har én tidssone. Hvert tidspunkt vises i enhetens tidssone. HuaHan oppgir ingen forventet leveringsdato eller vekt, så Peek viser ingen av delene.

Når HuaHan navngir en lokal transportør Peek kjenner, med et nummer i den transportørens form, sier pakkekortet det (for eksempel «Delivery with USPS» eller «Announced to USPS, not received yet», mens den transportøren bare har forhåndsmeldingen uten egen skanning) og lister den transportørens nummer etter HuaHans. Peek spør da også den transportøren. Hvis HuaHan gir et postalt sporingsnummer (to bokstaver, ni sifre, to bokstaver) og ingen transportør Peek kjenner, spør Peek mottakerlandets post; for et annet nummer den ene transportøren formatet peker mot. Så snart den transportøren viser en skanning som er minst like ny som HuaHans nyeste, følger Peek pakken der og beholder HuaHans historikk. Hvis HuaHan ikke gir noe nummer for den lokale transportøren, blir Peek hos HuaHans sporer, som fortsetter å videreformidle den transportørens skanninger.

Når HuaHans sporer ikke kan nås, spør Peek sporingstjenester i stedet og viser historikken de har, med deres ord.

Mens du har pakken åpen, eller på dens leveringsdag med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 lokal tid på den dagen pakken går ut til levering (hvert 5. når sjekken åpner en nettleser), så lenge HuaHans egen sporer svarer; ellers hver time. Gjennom sporingstjenester er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen under samme vilkår. Når en annen transportør overtar leveringen, følger Peek den transportørens eget tempo. Etter to dager uten nytt (12 timer mens pakken fremdeles viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om «Every scan», «Important steps» eller «Delivery only». «Important steps» dekker `Import Customs clearance started`, China Posts tollskanninger som HuaHan videreformidler på kinesisk for en pakke sendt med post (slik som `送交出口海关` og `送交境外进口海关`), leveringsrunden, et hentested og leveringen, ikke flyvninger eller HuaHans egne eksporttollskanninger: eksportfortollingen på vei til flyplassen, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, er et rutinetrinn før flyvningen, og Peek viser det som «In transit». Peek kan ikke kontakte HuaHan eller selgeren for deg.

## Spørsmål om HuaHan-sporing

### Hva er HuaHan Logistics (华翰物流)?

En kinesisk transportør, også kalt HuaHan Express eller 华翰速递, som sender pakker til utlandet. I historikkene Peeks kode har, starter skanningene på senteret i Shenzhen, følger flyvningen og tollen og ender med skanningene fra den lokale transportøren som leverer i mottakerlandet.

### Hvor kan jeg spore en HuaHan-pakke?

I feltet ovenfor, eller på HuaHans egen sporer på hh-exp.cn. Den sporeren ber deg bestå en sjekk først: klikke i rekkefølge eller løse et enkelt regnestykke. Bruk hele HHW…YQ-nummeret.

### Hva betyr «Has been given to local carrier» på HuaHan-sporing?

Importtollen har sluppet pakken gjennom, og HuaHan har overlevert den til transportøren som leverer i landet ditt. Den transportørens skanninger følger i HuaHans historik.

### Hvem leverer HuaHan-pakker i landet mitt?

En lokal transportør, som HuaHans sporer kan navngi med sitt nummer for pakken. Peeks kode viser Sameday i én historikk og DPDs depotskanninger, leser USPS-numre, har DHLs data og CTT Express' melding for siste etappe på enkelte pakker, og leser Landmark Globals linjer for andre, med bposts nettverk som leverende etter overleveringen: sjekk HuaHans sporer eller spør selgeren.

### Hvem kontakter jeg om en savnet HuaHan-pakke?

Selgeren du bestilte fra: den booket pakken hos HuaHan. HuaHans egen hotline ligger i Kina (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 toll per varetype opptil €150 siden 1. juli 2026, €2 EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per varetype uansett verdi, hva en varetype er
- [HuaHan Express: 联系我们 (kontakt, på kinesisk)](https://www.hh-exp.com/lxwm) – hovedkontor i Shenzhen og den offisielle hotlinen 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, HHW-nummerform, sporeren og regnesjekken, skanningsordlyder, koder og trinnene deres, den lokale transportørens videresendte skanninger og duplikatlinjer, Samedays ordlyd, DPDs depotskanninger, forsøk og hentested, CTT Express' melding, China Posts og mottakerpostens skanninger på kinesisk på postlinjen og trinnene deres, Landmark Globals videresendte linjer, overleveringen til bposts nettverk og trinnene deres, den lokale transportørens navn og nummer med understreksuffiks og USPS-strekkoder, klokker, mottakerland, ingen leveringsdato eller vekt, overleveringen
:::
