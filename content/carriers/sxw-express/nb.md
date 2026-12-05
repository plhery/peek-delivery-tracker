---
title: SXW Express sporing: SXW-numre, skanninger og levering
description: Spor en SXW Express (Shengxingwang)-pakke fra Shenzhen: hvordan et SXW-nummer ser ut, hvor SXWs egen sporing er, hva trinnene betyr og kontakt.
slug: sxw-express-sporing
published: 2026-11-29
updated: 2026-11-29
---

SXW Express er navnet Peek bruker for Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), et logistikkselskap i Shenzhen i Kina som sender varer utenlands for bedrifter og nettbutikker. Hvis en kinesisk butikk sendte bestillingen din med SXW, se etter et nummer med SXW og tolv sifre — formen Peek kjenner som SXWs — og lim det inn i feltet over. Du kan også sjekke det selv på SXWs egen sporing, som åpnes fra boksen «Express Tracking» på sxwexpress.cn. Peek leser den samme sporingen for deg.

## SXW Express sporingsnummer: slik ser det ut

SXWs nettsted oppgir ikke noe nummerformat. Formen Peek kjenner som SXW Express', er SXW og tolv sifre, 15 tegn til sammen. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `SXW000000000017` | SXW og tolv sifre: SXW Express' oppsett. Peek navngir SXW Express med en gang. |
| `SXW00000000017` | Bare elleve sifre: ikke SXWs oppsett. Sjekk for et manglende siffer. |
| `GFUS00000000000017` | GFUS og fjorten sifre: et nummer fra [GOFO Express](carrier:gofo). SXWs registrering kan oppgi ett for en pakke til USA (se nedenfor). |

Mellomrom, bindestreker og små bokstaver spiller ingen rolle når du limer nummeret inn i Peek.

**Hvor du finner det.** Selgeren bestiller pakken hos SXW og gir nummeret videre. Hvis du ikke finner det, se [hvordan finne sporingsnummeret](guide:find-tracking-number).

**Sjekke det på SXWs nettsted.** På forsiden av sxwexpress.cn har fanen «Express Tracking» en boks der det står «Enter your tracking number here!» og knappen «Track». Resultatet åpnes i en ny fane, på SXWs sporing, på kinesisk. Den sporingen har også en engelsk side. Ved siden av boksen lenker en 17TRACK-logo til 17TRACK, en separat sporingstjeneste: det er ikke SXWs sporing.

## SXW Express sporingsstatuser forklart

De fleste trinnene på SXWs sporing er på engelsk; tre er på kinesisk, og Peek viser dem på engelsk. Her er de viktigste:

| SXWs sporing sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Parcel Data Received` | Selgeren har sendt pakkens opplysninger. Ingen har pakken ennå. | «Label created» |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Betyr at den elektroniske godsinformasjonen er mottatt: det samme, skrevet av SXWs sporingssystem. | «Label created» |
| `到达收货点` → `Arrived at the receiving point` | Betyr at pakken har ankommet mottakspunktet: SXW har den. Dette er den første skanningen i deres hender. | «Received by carrier» |
| `Parcel picked up` | Pakken er hentet: første skanning på fraktlinjen som transporterer den. | «Received by carrier» |
| `货物离开操作中心` → `Goods leave the operation center` | Betyr at godset har forlatt driftssenteret: SXWs eget senter. | «In transit» |
| `Parcel received at Shenzhen Sorting Centre.` | Et sorteringssenter i Shenzhen har pakken. | «In transit» |
| `Parcel processed at Shenzhen Sorting Centre.` | Sortert der. | «In transit» |
| `Parcel departure in Shenzhen Sorting Centre.` | På vei ut av det sorteringssenteret. | «In transit» |
| `Parcel departure in Transit Facility, Parcel Departure` | Pakken har forlatt et transittanlegg og er på vei. | «In transit» |
| `Customs declaration completed` | Eksportdeklarasjonen i Kina er ferdig, før flyet. Dette er tollen i Kina, ikke i landet ditt, og pakken er ikke holdt igjen. | «In transit» |
| `Parcel is leaving Airport, Parcel Leaving Port` | Flyet forlater flyplassen i Kina etter eksportdeklarasjonen. | «In transit» |

**Kinesiske og engelske linjer.** De kinesiske linjene kommer fra SXWs eget system, og de fleste engelske fra fraktlinjen som transporterer pakken. Dermed kan to linjer si nesten det samme: `货物电子信息已经收到` og `Parcel Data Received` betyr begge at opplysningene er inne, og `到达收货点` og `Parcel picked up` betyr begge at noen nå har pakken.

**Andre linjer.** SXWs sporing kan vise linjer som ikke står i denne tabellen. Peek leser en slik linje ut fra ordene der det lar seg gjøre, og viser den slik SXWs sporing skrev den.

**Tidspunkter.** Peek leser tider i Kina som Beijing-tid og viser dem i enhetens tidssone; fra den første linjen hvis sted ender på et annet lands kode, beholder den det landets lokale tid. Om vinteren er et trinn kl. 20:00 i Beijing kl. 13:00 i Paris eller Berlin, 12:00 i London og 07:00 i New York. Et trinn datert etter øyeblikket Peek sjekker, i Beijing-tid, venter til tiden er inne.

## Hvem som leverer SXW Express-pakker

SXWs nettsted sier at det tilbyr «DDU/DDP door-to-door delivery» og «local last-mile delivery», og at nettverket dekker Europa, Amerika, Sørøst-Asia, Midtøsten og Afrika. Produktlisten nevner UPS-linjer fra Hongkong, en «ARAMEX Special Line», en «Middle East and Europe small package» og en «US Express Mail Small Packet». Det sier ikke hvilket selskap som leverer pakken i landet ditt.

**Hva Peeks kode viser.** For en pakke til USA kan SXWs registrering oppgi et nummer fra [GOFO Express](carrier:gofo) (GFUS og fjorten sifre) ved siden av SXWs eget. Når den gjør det, oppgir Peek GOFO Express som selskapet som leverer («Delivery with GOFO Express») og viser nummeret og en lenke til GOFOs sporing. Det eneste unntaket er en registrering hvis sendingskanal nevner et annet selskap, for eksempel UPS: da navngir Peek ingen leverende aktør. Mens GOFO lister pakken men ikke har skannet den ennå, lyder linjen «Announced to GOFO Express, not received yet». Når GOFOs egen sporing viser en skanning som er minst like fersk som SXWs siste, eller nyere, følger Peek pakken der. Når registreringens sendingskanal nevner [Swiss Post](carrier:swiss-post), med et gyldig Swiss Post-nummer, for en pakke til Sveits eller Liechtenstein, overleverer Peek til Swiss Post på samme måte.

**Leveringsforsøk og henting.** Disse følger reglene til det leverende selskapet, og SXWs nettsted oppgir ingen. Spør selgeren hvilket selskap som leverer og om sporingsnummeret deres, og se [mislykket levering](guide:missed-delivery).

**Tollgebyrer i EU.** Siden 1. juli 2026 betaler varer kjøpt på nett utenfor EU, i pakker verdt opptil 150 €, en toll på 3 € per varetype. Siden 1. november 2026 påløper også et EU-håndteringsgebyr på 2 € per varetype, uansett verdi. En vare betyr her varene i en pakke som deler samme tollklassifisering og beskrivelse, samt opprinnelse der den må deklareres, uansett antall. For hva du betaler og hvordan i Storbritannia, Irland, USA, Canada og Australia, se [pakker holdt igjen i tollen](guide:customs).

## SXW Express-pakke kommer ikke frem eller sporing står stille

**Bare `Parcel Data Received` eller `货物电子信息已经收到`.** Selgeren har opprettet sendingen, men ingen har skannet pakken. Hvis ingenting følger etter noen dager, spør selgeren om den faktisk er sendt.

**«Waiting for SXW Express».** Peek har ingen trinn for nummeret ditt ennå: SXWs sporing kjenner det ikke, har ingen trinn for det eller har bare trinn skrevet på forhånd, og sporingstjenestene Peek spør har heller ingenting. Peek fortsetter å sjekke. Når SXW lister sendingen uten en skanning ennå, eller bare har trinn skrevet på forhånd, fortsetter Peek å vise «Waiting for SXW Express». Når verken SXWs sporing eller sporingstjenestene kjenner nummeret, viser Peek «Waiting for SXW Express» først og, etter to dager, «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.» Sammenlign nummeret med selgerens melding: SXW og tolv sifre.

**`Customs declaration completed`.** Det er eksportdeklarasjonen i Kina, før flyet, ikke tollen i landet ditt. Pakken er ikke holdt igjen, så Peek viser «In transit». Hvis du senere blir bedt om å betale importavgifter, se [pakker holdt igjen i tollen](guide:customs).

**Ingen nye trinn på flere dager.** Hvis Peek viser et GOFO Express-nummer, sjekk GOFOs sporing. Gå ellers etter butikkens leveringsestimat, og spør selgeren når det har passert. Mer i [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating) og [sporing av en pakke fra Kina](guide:tracking-from-china).

**Levert, men ingenting kom.** Spør det leverende selskapet og selgeren. Mer i [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller returnert.** Selgeren bestilte pakken hos SXW, så be selgeren eller markedsplassen om refusjon eller en ny pakke. Se [tapte pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## SXW Express telefonnummer og kundeservice

SXWs nettsted, sxwexpress.cn, oppgir ikke telefonnummer, e-post eller gateadresse. Siden «Contact US» har en tittel og ingenting annet, og panelet «Online Support» er tomt. Nettstedets medlemsinnlogging er for kontoer hos SXW: du trenger ikke en for å spore en pakke.

SXWs kunde er selgeren, så spør selgeren om bestillingen din først, og markedsplassen hvis selgeren ikke svarer. For en pakke GOFO Express leverer i USA, spør GOFO om selve leveringen.

## Spor en SXW Express-pakke med Peek

[Peek](/) navngir SXW Express med en gang for et nummer med SXW og tolv sifre, med «Detected carrier». Ingen annen transportør i Peeks katalog bruker den formen. Hvis selgeren ga deg et nummer i en annen form, lim det inn likevel: Peek følger mer enn 5 500 transportører. For å legge et nummer under SXW manuelt trykker du «Change» og søker etter SXW Express (å skrive Shengxingwang eller 胜兴旺 finner det også), eller bruker «Change carrier» på en pakke du allerede har lagt til.

Peek spør SXWs egen sporing — den som boksen på sxwexpress.cn åpner — uten konto, postnummer eller telefonnummer. Den viser statusen, hvert trinn med stedet når sporingen oppgir ett, og mottakerlandet. Den utelater navn, adresse, postnumre, vekt, antall kolli, kundereferanse, betalingsopplysninger, signatur og leveringsbevis som registreringen kan inneholde. SXWs sporing gir ingen leveringsdato, så Peek viser ingen.

Peek holder tilbake ethvert trinn datert etter øyeblikket den sjekker, og ethvert trinn skrevet mer enn 12 timer før tidspunktet det viser, eller mer enn 6 timer før det i samme sekund som et slikt trinn: trinn skrevet på forhånd er planer, ikke skanninger. Historikken starter da med «SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.» til pakken er levert eller returnert, og «Show them» viser disse trinnene, tonet ned, hvert med «Predicted for» og sin dag så lenge den ikke er kommet ennå, «Written in advance for» når den er passert. Et slikt trinn teller aldri som en skanning: det endrer ingen status og sender ingen varsling. Er ett av disse trinnene en levering der tiden er inne, og ingen skanning sier at pakken er levert eller returnert, legger Peek til under statusen: «SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.» Når SXWs sporing ikke kjenner nummeret ditt eller ikke kan nås, spør Peek sporingstjenester i stedet og viser deres kopi av trinnene, med deres egne ord.

Bortsett fra overleveringene til GOFO Express og Swiss Post over blir Peek hos SXWs sporing. Hvis selgeren gir deg det leverende selskapets nummer, legg det til i Peek som en egen pakke.

Mens du har pakken åpen, eller på dens leveringsdag med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil annethvert minutt fra kl. 06:00 lokal tid på utleveringsdagen så lenge SXW Express sin egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers, og etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier»), hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg om hver skanning, bare viktige trinn eller bare leveringen. «Important steps» dekker toll, problemer, leveringsrunden, mislykkede leveringer, henting, leveringen og returer, så ingen av trinnene i tabellen over utløser et varsel, `Customs declaration completed` inkludert. «Delivery only» dekker leveringsrunden og leveringen. Peek kan ikke kontakte SXW Express eller selgeren for deg.

## Spørsmål om sporing med SXW Express

### Hva er SXW Express?

Navnet Peek bruker for Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), på sxwexpress.cn. Nettstedet beskriver selskapet som en helhetlig grenseoverskridende logistikkleverandør i Shenzhen: sjø- og flyfrakt, jernbane til Europa, internasjonal ekspress og dør-til-dør-levering for eksportører og nettbutikker.

### Hvor kan jeg spore en SXW Express-pakke selv?

I boksen «Express Tracking» på forsiden av sxwexpress.cn: skriv inn nummeret og trykk «Track». SXWs sporing åpnes på kinesisk, med en engelsk side også. 17TRACK-logoen ved siden av boksen fører til en separat sporingstjeneste.

### Hva betyr «Customs declaration completed» i SXW-sporing?

At eksportdeklarasjonen i Kina er ferdig, før flyet. Peek viser det som «In transit»: dette er tollen i Kina, ikke i landet ditt, og pakken er ikke holdt igjen.

### Hvem leverer SXW Express-pakker i landet mitt?

SXWs nettsted sier ikke det. For en pakke til USA kan SXWs registrering oppgi et GOFO Express-nummer: Peek navngir da GOFO og følger pakken videre dit når GOFO har skannet den. Spør ellers selgeren hvilket selskap som leverer, og om sporingsnummeret deres.

### Hvem kontakter jeg om en manglende SXW Express-pakke?

Selgeren du bestilte fra: den bestilte pakken hos SXW. SXWs nettsted oppgir verken telefonnummer eller e-post. Hvis selgeren ikke svarer, åpne en tvist på markedsplassen.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (forside)](http://www.sxwexpress.cn/) – firmanavn, boksen «Express Tracking» som åpner SXWs sporing i ny fane, 17TRACK-logolenke ved siden av, medlemsinnlogging, produkter, kort firmabeskrivelse med «DDU/DDP door-to-door delivery»
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – basert i Shenzhen, grenseoverskridende logistikk, sjø, fly, jernbane og ekspress, DDP/DDU-levering og «local last-mile delivery», nettverk i Europa, Amerika, Sørøst-Asia, Midtøsten og Afrika
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – produktliste: UPS-linjer fra Hongkong, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktside uten telefonnummer, e-post eller adresse, tomt «Online Support»-panel
- [SXW Express: 会员登录 (medlemsinnlogging)](http://www.sxwexpress.cn:8082/) – firmanavn på kinesisk i SXWs sporingssystem
- [SXW Express: trace (sporing, engelsk side)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – SXWs sporing på engelsk; den kinesiske siden åpnes fra forsidens boks
- [Europakommisjonen: EUs tollreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € toll per varetype på pakker opptil 150 € siden 1. juli 2026, 2 € EU-håndteringsgebyr siden 1. november 2026
- [Europakommisjonen: Veiledning om 3 € toll og Unionens håndteringsgebyr (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – håndteringsgebyr per vare uansett verdi, hva en vare er
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, SXW-nummerform, Peek leser SXWs egen sporing, trinnformuleringer og stadier, Beijing-klokke, trinn datert eller skrevet på forhånd holdes tilbake, sporingstjenester som reserve, GOFO Express-nummer og overlevering med mindre registreringens kanal navngir en annen transportør, hva Peek viser og utelater
:::
