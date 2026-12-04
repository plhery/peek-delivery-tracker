---
title: HYWL sporing: Huiyi Logistics TRK-numre og skanninger
description: Spor en HYWL-pakke (Huiyi Logistics, 汇一物流) fra Kina: hvordan TRK-numre ser ut, hva engelske og kinesiske skanninger betyr og hvem du spør.
slug: hywl-sporing
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) er 深圳市汇一物流有限公司, et logistikkselskap i Shenzhen, Kina, som sender pakker til utlandet for nettbutikker. Hvis en butikk sendte bestillingen din med HYWL, består nummeret ditt av TRK og tolv tegn til, eller fire bokstaver, to sifre, D, fire sifre og fire bokstaver: lim det inn i feltet ovenfor. HYWL sin egen sporing ligger på nettsiden deres på kinesisk, og trinnene vises på engelsk, kinesisk eller begge deler. HYWL oppgir ikke selskapet som leverer i landet ditt.

## HYWL sporingsnummer: hvordan det ser ut

HYWL sine numre kommer i to oppsett, begge 15 tegn lange. Med oppdiktede tegn:

| Nummer | Hva det er |
| --- | --- |
| `TRK000000000000` | TRK og tolv tegn, hvert et siffer eller en bokstav fra A til F: oppsettet nettsiden til HYWL gir som eksempel. |
| `AAAA00D0000AAAA` | Fire bokstaver, to sifre, D, fire sifre og fire bokstaver: HYWLs andre oppsett. |
| `TRK00000000000` | Bare elleve tegn etter TRK: ikke HYWLs format. Sjekk om et tegn mangler. |

Ingen annen transportør i Peeks katalog bruker noen av oppsettene, men begge er bare svake treff, så Peek sjekker med HYWLs sporing før det regner et nummer som HYWLs (mer nedenfor). Mellomrom, bindestreker og små bokstaver spiller ingen rolle i Peek. HYWLs egen sporing leser nummeret nøyaktig slik det skrives, så skriv det inn med store bokstaver der.

**Hvor du finner det.** Selgeren bestiller pakken hos HYWL og sender nummeret videre i sendings-e-posten eller på ordresiden din. Finner du det ikke, se [hvordan du finner sporingsnummeret](guide:find-tracking-number).

**En sporingslenke.** En lenke til HYWLs sporing som ender på `?number=` eller `?trackingNumber=` og et nummer åpner akkurat den pakken. Lim inn hele lenken i Peek: den leser nummeret og plasserer pakken rett under Huiyi Logistics.

## Forklaring av HYWL sporingsstatuser

HYWLs historikk gir hvert trinn en status og en formulering. Sporingen viser pakkens status øverst, deretter tidspunkt, tekst og sted for hvert trinn, eldste først. Statusene:

| HYWLs status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Picked Up` | HYWL har pakken. | «Received by carrier» |
| `In Transit` | Alt fra avgang fra HYWLs innleveringspunkt i Kina til turen inne i landet ditt. | «In transit» |
| `Customs` | Et tolltrinn. De som finnes i Peeks kode sier at Kinas eksportfortolling er ferdig. | «In transit» for dem, «At customs» for ethvert annet |
| `Out for Delivery` | Ute til levering. | «Out for delivery» |
| `Delivered` | Levert. | «Delivered» |

Formuleringene sier mer. I den rekkefølgen en pakke får dem:

| HYWL skriver | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) har tatt imot pakken. Det er første trinn, med en by og en kontorkode. | «Received by carrier» |
| `Departed Pickup Point`, `离开收寄点` | Den har forlatt stedet der HYWL tok imot den. | «In transit» |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | På et behandlingssenter i Kina og deretter sendt videre. | «In transit» |
| `邮件到达处理中心`, `邮件离开处理中心` | Ankommet et behandlingssenter og deretter forlatt det. | «In transit» |
| `Received by Carrier`, `承运商接收` | Transportøren på HYWLs rute har mottatt pakken fra HYWL. Det er ikke en ny sending. | «In transit» |
| `Departure from`, `启运` | Forlatt stedet som står i parentes. | «In transit» |
| `In Transit`, `快件在该国内转运中, 干线中转` | Underveis. Den kinesiske teksten sier at den beveger seg innen Kina på hovedlinjen. | «In transit» |
| `Customs Clearance Completed`, `出口清关完成` | Kinas eksportfortolling er ferdig. Ikke tollen i landet ditt. | «In transit» |
| `Departure from International Hub`, `Arrival at Transit Hub` | Forlatt en internasjonal hub og deretter nådd en transitthub på veien. | «In transit» |
| `Arrival at` | Ankommet destinasjonslandet, angitt med landskoden i parentes. | «In transit» |
| `邮件在该国内转运中` | Underveis innen destinasjonslandet. | «In transit» |
| `Arrival at Processing Center`, `Departure from Processing Center` | På et behandlingssenter i landet ditt og deretter forlatt det, med byen din i parentes. | «In transit» |
| `Dispatching`, `出门投递` | Ute til levering. | «Out for delivery» |
| `Delivered`, `已妥投` | Levert. | «Delivered» |

**Steder.** HYWLs trinn i landet ditt nevner byen din og postnummeret ditt, og første trinn en by og en kontorkode. Som sted for hvert trinn bruker Peek bare byen, men trinnets tekst beholder postnummeret og eventuelle navn etter «signed by» eller 签收人, slik HYWL skriver dem. En delt lenke viser leveringen som «Delivered» og utelater de andre trinnene som nevner byen din og postnummeret ditt.

**Trinn på to språk.** Når HYWL skriver et trinn på engelsk og deretter på kinesisk med samme sted (for eksempel `Dispatching`, deretter `出门投递`), beholder Peek bare den engelske delen med stedet i hakeparentes.

**Tider.** HYWLs sporing viser hver tid uten tidssone. Trinn der stedet står på kinesisk, eller ligger i Shenzhen, Guangzhou, Dongguan, Huizhou eller Hongkong, står i Beijing-tid: om vinteren er 20:00 der kl. 12:00 i London og 07:00 i New York.

**Fremdaterte trinn.** HYWLs sporingsside opplyser at de ansatte oppretter ordrene og vedlikeholder sporingen i et internt backoffice. Historikken kan inneholde trinn datert senere enn øyeblikket du ser, og HYWLs sporing viser dem likevel under en status som også kan ligge foran. Peek holder tilbake hvert slikt trinn fra HYWLs sporing til tidspunktet har passert: et trinn i Kina etter Beijing-tid, alle andre lest som UTC. Peek retter seg etter trinnene det beholder, ikke etter HYWLs status. Et fremdatert trinn har ennå ikke skjedd, selv ikke `Delivered`.

## Hvem leverer HYWL-pakker

HYWLs nettside sier at selskapet tilbyr linjer med utlandslevering, men det nevner intet leveringsselskap, og HYWLs sporing gir verken selskapet eller nummeret dets for pakken. Peeks kode nevner heller ingen for noe land. Dermed vet ikke Peek hvem som leverer HYWL-pakker i USA, Storbritannia, Irland, Canada eller Australia, og kan ikke overføre pakken til dem.

HYWLs egne trinn går helt frem til leveringen: `Dispatching`, deretter `Delivered`. Peek fant ingen HYWL-leveringstider og ingen regler for leveringsforsøk, hentelapper, utleveringssteder eller hentefrist: de gjelder hos det leverende selskapet. Hvis en levering går galt, spør selgeren hvilket selskap som leverer bestillingen din og om sporingsnummeret dets, og se deretter [mislykket levering](guide:missed-delivery).

## HYWL-pakke kommer ikke frem eller sporing står fast

**«暂时无法获取轨迹，请确认单号是否正确或稍后再试。»** HYWLs sporing sier dette når den ikke finner nummeret eller ikke kan svare: «kan ikke hente sporingen nå, sjekk at nummeret er riktig eller prøv igjen senere». Sjekk nummeret tegn for tegn med store bokstaver. Kommer det ingenting etter noen dager, spør selgeren om pakken faktisk er sendt.

**«已查到单号，暂无更多轨迹节点。»** «Nummer funnet, ingen flere sporingstrinn foreløpig»: ordren finnes, men HYWL har ennå ikke lagt inn trinn på den. Spør selgeren når pakken ble overlevert.

**HYWLs sporing viser mer enn Peek.** Peek holder tilbake trinn på HYWLs sporing som er datert etter øyeblikket Peek sjekker, så HYWLs side kan vise trinn Peek ikke viser. Sjekk tidspunktene deres: et fremdatert trinn har ikke skjedd ennå. Følg leveringsanslaget butikken ga deg, og spør selgeren når det har passert. Mer i [hvorfor sporing slutter å oppdateres](guide:tracking-not-updating) og [sporing av en pakke fra Kina](guide:tracking-from-china).

**Ingenting etter `Arrival at`.** Pakken har kommet til landet ditt. I Irland og resten av EU betaler en netthandel fra utenfor EU €3 i toll per produkttype når verdien er €150 eller lavere (siden 1. juli 2026) og, siden 1. november 2026, et EU-håndteringsgebyr på €2 per produkttype uansett verdi. HYWL sier ikke hvem som betaler dem. Blir du bedt om å betale importavgifter, se [pakker holdt i tollen](guide:customs). Ligger den stille i dagevis, spør selgeren hvilket selskap som leverer den og under hvilket nummer.

**`Delivered`, men ingenting kom.** Sjekk først tidspunktet for trinnet: ligger det fortsatt frem i tid, har trinnet ikke skjedd. Har det passert, gi beskjed til selgeren og spør hvilket selskap som leverte. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller returnert.** Selgeren bestilte pakken hos HYWL, så selgeren eller markedsplassen er den du ber om refusjon eller ny pakke. Se [tapte pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## HYWL kontaktnummer og kundeservice

Lest 30. oktober 2026 er nettsiden til HYWL på kinesisk og rettet mot selgere som bestiller sendinger. Den oppgir en adresse i Yantian-distriktet i Shenzhen og 待补充 («legges til senere») der telefonnummer og e-post skal stå.

Selgeren bestilte pakken med HYWL og er den du spør om bestillingen din, og markedsplassen dersom selgeren ikke svarer.

## Spor en HYWL-pakke med Peek

[Peek](/) kan ikke være sikker på et HYWL-nummer bare ut fra formen. Lim det inn likevel: Peek følger mer enn 4 500 transportører. Mens du legger det til, spør Peek HYWLs sporing («Checking tracking services…») og viser «Huiyi Logistics has this parcel.» når sporingen kjenner nummeret. Ellers trykker du på «Change» og velger Huiyi Logistics under «Fits this number» (å skrive HYWL eller 汇一物流 finner den også), eller bruker «Change carrier» på en pakke du allerede har lagt til.

Legger du til et TRK-nummer uten å velge transportør og HYWL ennå ikke lister det, viser Peek «Probably Huiyi Logistics» og «Waiting for Huiyi Logistics’s first scan» og fortsetter å spørre. Etter en uke ber den deg sjekke nummeret eller velge en annen transportør.

Peek viser status, hvert trinn med sted og destinasjonslandet når HYWLs post oppgir det. Den leser trinn i Kina i Beijing-tid, finner ut klokken til de øvrige fra sted eller etappe, og viser hvert tidspunkt i enhetens tidssone, nyeste først; på peektracker.com og i iPhone- og Android-appene slutter historikken med «Times are in your time zone:» og navnet på tidssonen. Den utelater opprinnelseslandet. Mens pakken er på vei, kan ruten på ditt eget kart ende i byen din; delte lenker viser den ikke. HYWL gir ingen forventet leveringsdato, vekt, leverende selskap eller nummer, avsender- eller mottakernavn eller leveringsbevis, så Peek viser ingenting av det.

Når HYWLs sporing ikke kan nås, spør Peek sporingstjenester i stedet og viser historikken de sitter på, med deres ord. Kopiene deres kan vise fremdaterte trinn, men et trinn datert mer enn én time etter Peeks sjekk blir aldri pakkens status. Sjekk derfor tidspunktet på hvert trinn.

Peek holder seg til HYWLs sporing: hvis selgeren gir deg det leverende selskapets nummer, legg det til som en egen pakke. Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt. Med `Dispatching` eller `出门投递` viser pakken «Out for delivery», og under samme vilkår sjekker Peek opptil annethvert minutt, men bare så lenge HYWLs egen sporing svarer, på det trinnets dag og fra kl. 6:00 lokal tid; mens sporingstjenester svarer er det hver time, hver 3. time etter en stille dag, og den dagen opptil hvert 15. minutt kun mens du har pakken åpen eller varsler på. Ellers, og etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier»), sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle om hver skanning, bare viktige trinn eller bare leveringen: «Important steps» dekker `Dispatching` og `Delivered`, ikke HYWLs eksporttoll eller sortering. Peek kan ikke kontakte HYWL eller selgeren for deg.

## Spørsmål om HYWL sporing

### Hva er HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), et logistikkselskap i Shenzhen, Kina. Selskapet oppgir at det ble grunnlagt i 2013 og sender pakker til utlandet for grenseoverskridende nettbutikker og handelsselskaper. Numrene starter med TRK eller har en D mellom sifre.

### Hvor kan jeg spore en HYWL-pakke?

I feltet ovenfor, eller på HYWLs sporing på szhywl.it.com på kinesisk: skriv nummeret med store bokstaver og trykk 官网查询. Den andre knappen, 17TRACK 查询, åpner det samme nummeret på sporingstjenesten 17TRACK.

### Hva betyr 出门投递 og 已妥投 i HYWL-sporingen?

出门投递 er ute til levering, `Dispatching` i HYWLs engelske ordlyd. 已妥投 er levert: `Delivered`. Sjekk trinnets tidspunkt: HYWLs sporing viser også fremdaterte trinn, og de har ikke skjedd ennå.

### Hvem leverer HYWL-pakker i landet mitt?

HYWL oppgir det ikke, og sporingen gir intet leveringsselskap eller nummer; Peeks kode nevner heller intet. Spør selgeren hvilket selskap som leverer bestillingen din.

### Hvem kontakter jeg om en manglende HYWL-pakke?

Selgeren du bestilte fra: den bestilte pakken hos HYWL. Nettsiden til HYWL oppgir verken telefonnummer eller e-post, bare 待补充 («legges til senere»).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – selskapsnavn, Shenzhen, 2013, kunder og tjenester, utlandslevering, sporingens to knapper, adresse i Yantian, telefon og e-post «legges til senere»
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – offentlig sporing, ordrer og sporing vedlikeholdt i backoffice, meldinger, tider skrevet ut som lagret, lenken som åpner én pakke
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 toll per produkttype opptil €150 siden 1. juli 2026, €2 håndteringsgebyr siden 1. november 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, nummeroppsett og deres svake treff, lenker, koder, formuleringer og stadier, engelsk del av tospråklige trinn, steder og postnumre, Beijing-klokke, fremdaterte trinn holdt tilbake, intet leverende selskap, hva Peek viser og utelater
:::
