---
title: YunExpress sporing: YT-numre, statuser og hvem som leverer
description: Spor en YunExpress (YT / YT2)-pakke på yuntrack.com: hvilken transportør som bruker YT-numre, hva statuser betyr, hvem som leverer og leveringstider.
slug: yunexpress-sporing
published: 2026-11-29
updated: 2026-11-29
---

YunExpress (også skrevet Yun Express) er logistikktransportøren fra Shenzhen bak sporingsnumre som begynner med `YT` — inkludert `YT2` og `YT22` — etterfulgt av 16 sifre (18 tegn totalt), brukt av selgere på Amazon, Temu, SHEIN og AliExpress. Spor en `YT`-sending på [yuntrack.com](https://www.yuntrack.com/), YunExpress' egen sporingsplattform, eller lim nummeret inn i feltet over. YunExpress nevner ingen tekstmeldinger eller e-poster til mottakere, så se i butikkens sendings-e-post eller på ordresiden din.

## YunExpress sporingsnummer: YT og 16 sifre

Yuntrack ber om «your YunExpress tracking number (starting with YT)» og oppgir ingen lengde. Oppdiktede eksempler med [andre transportørers lignende numre](guide:tracking-number-formats):

| Nummer | Peek leser det som |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT og 16 sifre). |
| `YT1234567890123` | [YTO Express](carrier:yto), en annen transportør (YT og 13 sifre). |
| `YT123456789012345` | Ikke YunExpress (YT og 15 sifre): se etter et manglende siffer. |
| `LP12345678901234` | En AliExpress-logistikkreferanse (LP og 14 sifre), se [Cainiao](carrier:cainiao). |

Begynner det med YT2 eller YT22? Det er fortsatt et YunExpress-nummer: YT etterfulgt av 16 sifre, uansett hva de starter med. YunExpress sier ikke hva sifrene står for, så tell dem heller enn å lese noe inn i dem.

Finner du det ikke i butikkens meldinger? Se [hvordan finne sporingsnummeret](guide:find-tracking-number).

Yuntrack tar opptil 100 numre per søk, skilt med komma, mellomrom eller linjeskift. Når en lokal transportør tar over, kan pakkens detaljside vise den transportørens eget nummer under «Additional Notes». YunExpress oppgir ingen tid for når et nytt nummer dukker opp; hvis yuntrack svarer `Not Found`, sjekk YT og alle 16 sifrene, og be deretter butikken bekrefte det.

## Hva sporingsstatuser hos YunExpress betyr

Yuntrack er bare på engelsk. Den plasserer hver pakke under en fane (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` eller `Returned`) og lister skanningene. De vanlige i grov rekkefølge:

| YunExpress sier | Hva det betyr for deg |
| --- | --- |
| `Shipment information received` | Selgeren har sendt opplysningene; YunExpress har kanskje ikke pakken ennå. |
| `Shipment picked up` | YunExpress har hentet den hos selgeren. |
| `The country of origin commences customs declaration.` | Eksporttoll der den sendes fra, ikke din. |
| `International flight has departed`, `Departed from AIRPORT` | På sin internasjonale flyvning. |
| `Start Customs Clearence` | Importtollen har startet (YunExpress' skrivemåte). |
| `Customs inspection - Import` | Tatt ut til tollkontroll. |
| `Clearance processing completed - Import` | Kommet gjennom tollen. |
| `Delivered to local carrier` | Overlevert til transportøren som leverer den, ikke til deg. |
| `Item accepted` | Videresendt fra den transportøren: den har overtatt pakken fra YunExpress. En overlevering, ikke en levering til deg. |
| `Arrived at GOFO Regional Destination Facility` | Fremme hos GOFO, den siste-mil-transportøren som nevnes i skanningen. |
| `The driver is out for delivery` | Ute med sjåføren. |
| `Your parcel is out for delivery.` | Videresendt fra J&T Express Australia for en pakke til Australia: ute med sjåføren. Kan ende med J&Ts kundeservicenummer. |
| `Item is out for delivery` | Videresendt fra transportøren bak `Item accepted`: ute med sjåføren. |
| `Delivered by Mailbox` | I postkassen din. |

`Transit` betyr underveis; den nyeste skanningen viser trinnet. YunExpress forklarer ikke `Alert`, fanen for pakker med et problem: les linjen under og spør butikken hvis ingenting endrer seg.

Etter `Delivered to local carrier` følger den lokale transportørens egne linjer, også på engelsk ([hva de betyr](guide:tracking-statuses)). DPDs `Sender goods issue` er en dataregistrering mens pakken fortsatt er i Kina, ikke et problem med varene dine. Hvis DHL i Tyskland tar over, videresender YunExpress dets linjer: `The instruction data for this shipment have been provided by the sender to DHL electronically` er DHLs dataregistrering, «Label created» i Peek; `Pick-up was successful.` er DHLs henting etter overleveringen, ikke den første hentingen. Så kommer `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (mellom pakkesentre, ikke leveringsrunden) og `The shipment has been processed in the destination parcel center`, det nær deg, og `Movement / tour vehicle arrived`, ved leveringsdepotet før runden lastes: alle «In transit» i Peek. `Not delivered-Consignee could not be reached` er en runde der ingen var å treffe: «Delivery attempted». Yuntracks sidekode har også en fremdriftslinje (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); `Pickup` der er hentingen hos selgeren, ikke et hentested. For noen pakker viser yuntrack også en `Estimated delivery time`.

## Hvem leverer YunExpress-pakker i Storbritannia og USA

YunExpress flyr pakker ut av Kina, får dem tollklarert og overleverer dem deretter til en lokal transportør, [den vanlige ruten for pakker fra Kina](guide:tracking-from-china). Linjene etter `Delivered to local carrier` nevner noen ganger transportøren som har din.

**Storbritannia og Irland.** YunExpress lanserte en egen UK-linje i 2016, men sidene nevner ingen leveringspartner i Storbritannia eller Irland, og ikke noe kontor eller telefonnummer for mottakere der: for levering, spør transportøren som nevnes i sporingen din. Én av linjene leverer over hele Storbritannia, inkludert øyer innenfor, men ikke til øyer utenfor som Jersey og Guernsey. Sidene sier ingenting til britiske kjøpere om mva. eller toll; se [hva du kan måtte betale](guide:customs).

**USA.** YunExpress' kinesiske side tilbyr selgere en siste-mil-tjeneste, CIRRO-E-COMMERCE, uten å si hvilke pakker den frakter. YunExpress lanserte også en «US Standard Postal Service»-linje i 2020, men sier ikke hvilken lokal transportør som leverer en bestemt amerikansk pakke. Noen amerikanske historikker viser at [GOFO](carrier:gofo) leverer: skanningene deres videresendes fra GOFO, siste-mil-transportøren som nevnes i dem, og GOFOs egen sporing kjenner disse pakkene under samme YT-nummer.

YunExpress sier ingenting til mottakere om leveringsforsøk, hentelapper, oppbevaringstider eller endring av tidspunkt; for dette, sjekk den lokale transportøren som nevnes i sporingen.

En udatert kinesisk YunExpress-artikkel beskriver hentestedslinjer i Europa: YunExpress velger nærmeste hentested eller pakkeskap innen 3 km, eller du velger selv. Den oppgir 6 til 10 kalenderdager i gjennomsnitt fra innlevering til hentestedet og sier at sporingen viser hentestedets adresse.

## YunExpress-sporing oppdaterer ikke, forsinket eller tapt

YunExpress gir mottakere ingen trinn, reklamasjonsskjema eller frist for en fastlåst, forsinket, tapt eller skadet pakke. Kunden er kontoinnehaveren som signerer kontrakten, så selgeren eller butikken har kravet: kontakt butikken eller markedsplassen med ordre- og YT-numrene dine. For lange pauser mellom skanninger, se [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating).

Står fast på `Customs inspection - Import`? YunExpress' blogg for selgere sier at det å bli tatt ut ikke i seg selv betyr et langt opphold; kontrollnivået avgjør. En dokumentkontroll legger vanligvis til noen virkedager opptil rundt en uke; en skanning eller fysisk inspeksjon ofte én til to uker, noen ganger med lager- eller inspeksjonsgebyrer; en gjennomgang hos myndighetene uker til over en måned. Hva du kan skylde står i [pakke holdt igjen i tollen](guide:customs).

Merket som levert men ikke der? Sporingssiden kan tilby et leveringsbevis; spør deretter den lokale transportøren og butikken, og se [hva annet du bør sjekke](guide:delivered-not-received). `Returned` betyr at den er på vei tilbake; YunExpress publiserer ingen returregler for mottakere, så spør butikken.

## YunExpress telefonnummer og kundeservice

I oktober 2026 oppga YunExpress ikke telefonnummer, skjema eller kontor for mottakere i Storbritannia, Irland eller USA. Det oppga:

- **E-post** info@yunexpress.com, som «Customer Service» i bunnteksten på yunexpress.com, 8:00 til 23:00 uten tidssone. Det sier ikke at mottakere betjenes; forsiden tilbyr «Human experts with rapid responses (EN/CN)».
- **Telefon** 400-8575-500 på yunexpress.cn, et nummer i Fastlands-Kina; det sier ikke om det virker fra utlandet.
- **Regionale kontakter** bare for Asia og Australia.

Yuntracks Feedback-boks gjelder nettstedet. Begynn med butikken, som har kontrakten, deretter den lokale transportøren som nevnes i sporingen. Hvis det er GOFO i USA, ligger kundeservicen på dets amerikanske side, gofo.com.

## Sporing av en YunExpress-pakke med Peek

[Peek](/) kjenner igjen YT og 16 sifre som YunExpress og tar yuntrack.com-lenker. Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker den opptil hvert 10. minutt (hvert 5. minutt fra kl. 06.00 lokal tid den dagen pakken skannes ute til levering, mens YunExpress' egen sporing svarer); ellers hver time. Via sporingstjenester er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen under samme vilkår. Den legger hver skanning på et kart og kan varsle deg når statusen endres. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den viser status, historikk, stedet for hver skanning og leveringstidspunkt. Den leser skanninger i Kina etter kinesisk klokke; flyets landing og linjene som slutter på `- Import`, når de ikke nevner noen by, etter klokken på ankomstflyplassen YunExpress oppgir; J&T Express Australias skanninger av en pakke til Australia etter Sydney-tid uansett hvilken delstat depotet ligger i; og de fleste andre etter klokken på stedet sitt eller, når de ikke nevner noe, etter skanningene før eller etter dem. Den viser hvert tidspunkt i enhetens tidssone.

Når YunExpress navngir den lokale transportøren og nummeret dens, kan Peek følge pakken over til den transportøren, men ikke for hver pakke. Den viser ingen forventet leveringsdato eller hentested for YunExpress-pakker, utelater ordrereferanser og kan ikke kontakte YunExpress eller sende reklamasjon for deg.

## Spørsmål om YunExpress-sporing

### Hvilken transportør bruker YT- og YT2-sporingsnumre?

YunExpress, når `YT` etterfølges av 16 sifre (18 tegn til sammen), inkludert numre som begynner med `YT2` eller `YT22`. Både YunExpress' side og yuntrack ber om et nummer «starting with YT». `YT` og 13 sifre er [YTO Express](carrier:yto), en annen kinesisk transportør. Spor et YunExpress-nummer på yuntrack.com eller lim det inn i feltet over; når en lokal transportør tar over, kan sporingen vise den transportørens nummer også.

### Hva er yuntrack.com og hvilken bransje er det i?

`yuntrack.com` er YunExpress' egen Track & Trace Platform. YunExpress er en grenseoverskridende pakkelogistikk- og frakttransportør grunnlagt i Shenzhen i 2014. YunExpress lenker til den som «Tracking» fra yunexpress.com, og sporingsboksen på yunexpress.com åpner resultatene dine der. Den er på engelsk, tar opptil 100 YT-numre per søk og krever ingen konto.

### Er YunExpress seriøst?

Ja, det er et reelt logistikkselskap: Shenzhen Qianhai YunExpress Logistics Co., Ltd., grunnlagt i Shenzhen i 2014. Etter eget utsagn ble det en anbefalt logistikkpartner for Amazon i 2017 og en offisiell partner for AliExpress i april 2025.

### Hvor holder YunExpress til?

I Longgang District, Shenzhen, Kina. Det oppgir ikke noe kontor for mottakere i Storbritannia, Irland eller USA; personvernerklæringen fra 2024 nevner Hongkong YunExpress Logistics Limited som behandlingsansvarlig utenfor Fastlands-Kina.

### Hvor lang tid tar YunExpress på å levere?

Etter YunExpress' egne estimater for selgere tar Standard Express 3 til 5 virkedager til Storbritannia, 5 til 8 til USA, 8 til 10 til Canada og 4 til 7 til Australia. Priority Express, lansert i 2024 for Storbritannia og USA, gir de samme 3 til 5 dagene til Storbritannia bortsett fra avsidesliggende postnumre, og 5 til 8 til USA. En kinesisk produktside for en annen linje gir 5 til 8 virkedager til Storbritannia, 6 til 10 til Irland og 8 til 15 til USA. Du kan vanligvis ikke se hvilken linje selgeren valgte, og tollkontroller tar ekstra tid.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – YunExpress' sporingsside, YT-numre, kun engelsk, Feedback
- [YunExpress: Yuntrack sidekode](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – «starting with YT», skilletegn, faner, Alert, fremdriftslinje, Additional Notes, leveringsbevis, estimert leveringstid
- [YunExpress: Yuntrack resultatsidekode](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – faner, Not Found, Last Mile Tracking, 100 numre per søk, ingen konto nødvendig
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – selskap, adresse, e-post, åpningstider, «starting with YT», sporingsboks og lenken «Tracking» til yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, UK-linje 2016, amerikansk postlinje 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – kontraktholder som kunde, selskap i Hongkong
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – markedsplasser
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standardtider
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – UK- og USA-linjer, tider, avsidesliggende postnumre
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – en annen linjes tider, UK-dekning uten Jersey eller Guernsey
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – hentestedslinjer
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – AliExpress-partner
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – tollkontroller
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – småpakker, kinesisk nummer, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionale kontakter
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek leser og viser, GOFOs skanninger i YunExpress-historikker, skanningsklokker
:::
