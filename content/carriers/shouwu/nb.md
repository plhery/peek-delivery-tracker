---
title: Shouwu sporing: SWECN…YQ-numre, statuser og levering
description: Spor en pakke fra Shouwu International (守务国际) fra Kina: hvordan SWECN…YQ-nummeret ser ut, hva statusene betyr og hvem som leverer pakken.
slug: shouwu-sporing
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, også SWE) er et logistikkselskap i Shanghai som sender pakker for nettbutikker i Kina til Europa og USA, der en lokal post eller budtjeneste leverer dem. Hvis en butikk sendte bestillingen din med Shouwu, starter nummeret med SWECN og slutter med YQ: lim det inn i feltet over eller i Shouwus sporing på [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Butikken gir deg nummeret sammen med sendingsdetaljene for bestillingen din.

## Shouwu-sporingsnummer: hvordan det ser ut

Shouwus fraktbrevnumre består av SWECN, tolv sifre og YQ, totalt 19 tegn. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, tolv sifre og YQ: et Shouwu-fraktbrevnummer. |
| `SWECN48291057364YQ` | Bare elleve sifre: ikke Shouwus format. Sjekk om et siffer mangler. |
| `JSEAA4829105736YQ` | Slutter også på YQ, men begynner med JSE: et nummer fra [JS Express](carrier:js-express). |

Andre kinesiske speditører lar også fraktbrevnumrene sine slutte på YQ, med egne bokstaver foran og i Peeks katalog oftest ti sifre. SWECN og tolv sifre kjennetegner Shouwu. Mellomrom, bindestreker og små bokstaver spiller ingen rolle i Peek.

**Hvor du finner det.** Hvis det ikke står i butikkens sendings-e-post eller på bestillingssiden din, se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number).

**Du kan få budtjenestens nummer i stedet.** Shouwu lar selgeren velge hvilket nummer som sendes videre: Shouwus eget, som følger pakken hele veien, eller nummeret til budtjenesten som leverer i landet ditt. En Shouwu-pakke kan derfor nå deg under et nummer fra [Royal Mail](carrier:royal-mail), Yodel eller [Evri](carrier:evri) i Storbritannia, eller et [USPS](carrier:usps)-nummer i USA. Lim det inn uansett: Peek følger over 5 500 transportører.

**En sporingslenke.** Shouwus knapp «Copy Link» gir en lenke til sporingen med `?q=` og nummeret. Den åpner den pakken, og du kan lime inn hele lenken i Peek. Shouwus sporing tar opptil 40 numre samtidig, ett per linje.

## Shouwus sporingsstatuser forklart

Shouwus sporing er på engelsk under en kinesisk overskrift. Den gir hver pakke en status og mottakerlandet, og deretter tidspunkt og tekst for hver skanning, men ikke stedet.

| Shouwus status | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Not Found` | Shouwu har ingenting under det nummeret ennå: «We seem can't identify the number.» | «Waiting for Shouwu International» |
| `Preparing` | Shouwu forklarer det som en pakke innlevert til lageret i Kina, eller som veies og forsegles der. Det kan vises før første skanning. | «Label created», deretter «Received by carrier» etter partnerens henting eller en lagerskanning |
| `In Transit` | Alt fra overlevering til en transportør til toll og reisen i landet ditt. | «In transit», eller den nyeste skanningens trinn, som «At customs»; «Label created» så lenge det bare finnes ordredata og `Carrier received the shipment` |
| `Undelivered` | Et leveringsforsøk mislyktes. | «Delivery attempted», eller «Ready for pickup» eller «Returned to sender» hvis den nyeste skanningen sier det |
| `Delivered` | Levert til mottakeren. | «Delivered» |

Shouwu kaller statusene sine «auto-judged by the system» og «only for information reference use». Skanningene forteller mer:

| Shouwu sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Selgeren har bestilt sendingen. Shouwu har den ikke ennå. | «Label created» |
| `Carrier received the shipment` | Shouwu skriver dette to timer etter ordredataene, dager før første lagerskanning: ingen har pakken ennå. | «Label created» |
| `Picked up by Shipping Partner` | Shouwus fraktpartner har hentet pakken hos selgeren: første skanning etter ordredataene. | «Received by carrier» |
| `Arrival processing center` | Shouwus lager i Kina har tatt imot pakken. | «Received by carrier» |
| `Package processing completed` | Lageret er ferdig med pakken før flyet. | «Received by carrier» |
| `Shipment started the customs clearance process at origin` | Eksportfortolling i Kina er i gang, et rutinetrinn før flyet. Tollen holder ikke tilbake pakken. | «In transit» |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Sendt fra omlastingslageret til flyplassen, der Kinas eksportfortolling pågår: ikke tollen i ditt land. | «In transit» |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kina har frigitt den for eksport; ingenting holdes tilbake. | «In transit» |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | På avgangsflyplassen etter eksportfortolling, under lasting på et fly. | «In transit» |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | På flyplassen i Shanghai, deretter fløyet ut av Kina. | «In transit» |
| `The ship has already set sail` | På en sjølinje: skipet har forlatt Kina etter eksportfortolling og før det når havnen i utlandet. | «In transit» |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Landet i landet ditt. | «In transit» |
| `NOA received` | Agenten i landet ditt har mottatt flyselskapets ankomstmelding; toll følger deretter. | «In transit» |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Tollen i landet ditt fortoller pakken. | «At customs» |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Tollen i landet ditt har sluppet den gjennom. | «In transit» |
| `Scheduled For Delivery` | Shouwus linje etter importfortolling, dager før budtjenestens depot og rute: en levering er planlagt, ikke i gang. | «In transit» |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Overlevert til budtjenesten som leverer i landet ditt, ikke levert til deg («deliverey» er Shouwus stavemåte). | «In transit» |
| `Your consignment has been picked up` | Budtjenesten har hentet den fra Shouwus depot i utlandet etter toll: ikke hentingen hos selgeren (den er `Picked up by Shipping Partner` tidlig i løpet) og ikke hentet av deg. | «In transit» |
| `Picked up` | I USA har FedEx hentet pakken fra Shouwus depot etter importfortolling (linjen oppgir sted og postnummer). Ikke hentingen hos selgeren (`Picked up by Shipping Partner`) og ikke hentet av deg. | «In transit» |
| `Arrived at FedEx location`, `Departed FedEx location` | FedEx' egne skanninger ved sine anlegg i USA etter at det hentet pakken fra Shouwus depot. | «In transit» |
| `The shipment has been processed in the destination parcel center` | DHL har sortert den på pakkesenteret som betjener adressen din før leveringsruten. | «In transit» |
| `Mis routed` | Budtjenesten som leverer i Tyskland sendte pakken til feil anlegg og sender den videre: en forsinkelse, ikke en stans. Leveringsruten kan likevel komme samme dag. | «In transit» |
| `Out for delivery` | På den lokale budtjenestens leveringsrute. | «Out for delivery» |
| `Abnormal delivery` | Ruten fikk ikke levert. Budtjenestens årsak følger som en egen skanning i vinkelparenteser, for eksempel `<Incorrect address.>`. | «Delivery attempted» |
| `The recipient is unknown` | DHLs rute i Tyskland fant ingen slik mottaker på adressen; pakken går i retur. | «Delivery attempted» |
| `Shipment will be returned to origin-Bad address` | DHL sender pakken tilbake fordi den ikke fant adressen: på vei tilbake, ikke hos avsenderen ennå. Spør selgeren. | «Needs attention» |
| `Delivered by post man`, `This parcel has been delivered` | Lokal post eller budtjeneste har levert den. | «Delivered», så snart Shouwus status sier `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL har levert den direkte fra pakkesenteret til en bedriftsadresse. Hvis DHL hadde sendt pakken i retur, betyr samme linje at returen nådde avsenderen. | «Delivered», eller «Returned to sender» etter en retur |

Når iMile leverer i Italia, videreformidler Shouwus historikk iMiles linjer med senteret i 【】-klammer (din kan nevne et annet senter enn Milan center eller ROM 10):

| Shouwu sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `【Milan center】Received.` | iMiles senter har mottatt pakken. | «In transit» |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Sendt videre til iMiles utleveringsstasjon og deretter ankommet der. | «In transit» |
| `【ROM 10】Shipment out for delivery.` | På iMiles leveringsrute. | «Out for delivery» |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Sjåføren fant deg ikke hjemme, og pakken er tilbake på utleveringsstasjonen. | «Delivery attempted» |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Etter to mislykkede ruter sender stasjonen den tilbake til iMiles senter. | «In transit» |
| `Back to Sender for reason: wrong recipient address or address related problem` | Etter mislykkede ruter sender iMile pakken i retur, her på grunn av adressen (en annen årsak kan stå etter kolonet): på vei tilbake, ikke hos avsenderen ennå. Spør selgeren. | «Needs attention» |
| `【Milan Transit Center】Order Closed.` | iMile lukker leveringsoppdraget uten å levere; spør selgeren. | «Needs attention» |

**Når DPD leverer.** På en linje [DPD](carrier:dpd-de) leverer, fortsetter Shouwus historikk med DPDs formuleringer, hver avsluttet med punktum: `In transit.`, deretter `At parcel delivery centre.`, DPDs depot som leverer, før ruten og igjen etter et mislykket forsøk («In transit»), samt `Out for delivery.` («Out for delivery»). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` er en rute som feilet på grunn av feil adresse: pakken går tilbake til DPDs depot, ikke til avsenderen («Delivery attempted»).

**Linjer på kinesisk.** Noen pakker får også linjer Shouwu skriver på kinesisk, som Peek viser slik de er skrevet. `货物电子信息已经收到` (varenes elektroniske opplysninger mottatt) kommer med ordredataene: «Label created». Deretter, alle «In transit»: `申报过港中` etter en partikode (partiet er deklarert for veien til Hongkong), `已到港，安排航班中` (ved avgangshavnen, venter på fly), `预计23号的航班` (booket fly, her den 23.; med `二程` foran for andre etappe), `航班已飞` og `二程航班已飞` (flyet, eller andre etappes fly, har lettet) og `已落地` (landet). `已落地，清关提货中` (landet, under fortolling og henting fra flyselskapet) er «At customs»; `清关完成` (fortollet) og `已交仓扫描` (skannet inn på den leverende budtjenestens depot) er «In transit» igjen.

**Klokkeslett som avviker med timer.** Shouwus system lagrer hver skannings lokale tid som om den var Beijing-tid, også skanninger i utlandet, og sporingen viser det i din tidssone. Dermed ser en skanning i Storbritannia eller USA ut til å skje timer for tidlig, og flyturen ser timer kortere ut. Følg rekkefølgen på radene. Peek regner ut klokken for hver skanning ut fra stedet eller etappen pakken var på og viser dem i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene slutter historikken med «Times are in your time zone:» og navnet på den.

## Hvem leverer Shouwu-pakker

Shouwu oppgir at det samarbeider direkte med USPS, Royal Mail, La Poste, DHL, DPD og Hermes. Linjesidene på kinesisk navngir budtjenestene per land:

- **Storbritannia.** De britiske linjene dekker hele Storbritannia. Sluttkurerene er Royal Mail, Yodel og Evri (stavet ERVI der); linjen for varer med batterier går hovedsakelig med Royal Mail.
- **USA.** De amerikanske linjene dekker hele landet, levert hovedsakelig av USPS; i historikker Peek har lest leverer også [FedEx](carrier:fedex) der.
- **EU.** Shouwu har også linjer til Tyskland, levert hovedsakelig av [DHL](carrier:dhl), [Hermes](carrier:hermes-de) eller [DPD](carrier:dpd-de) avhengig av linje, Frankrike (hovedsakelig [Colissimo](carrier:la-poste)), Nederland (hovedsakelig DHL), Sverige (hovedsakelig [Early Bird](carrier:early-bird)) og Italia (en økonomilinje på 10 til 12 arbeidsdager, levert av UniUni og [Poste Italiane](carrier:poste-italiane); i historikker Peek har lest leverer også [iMile](carrier:imile) der med linjene over). Også her kan selgeren gi deg budtjenestens nummer.
- **Irland, Canada og Australia.** Shouwu oppfører ingen linje for dem og nevner ingen budtjeneste. Spør selgeren hvem som leverer.

Shouwus sporing gir verken navn eller nummer på budtjenesten, utover det en skanningstekst eventuelt sier.

**Mislykkede leveringer.** Forsøk, hentemeldinger og utleveringssteder følger budtjenestens regler. Under `Undelivered` ber Shouwus sporing deg kontakte transportøren med én gang for ny levering eller hente pakken før fristen, ellers «might be returned to the sender». Shouwus linjevilkår for Storbritannia og USA på kinesisk sier at en uleverbar pakke ikke sendes tilbake til Kina og destrueres som standard. Reager uansett raskt på en hentemelding. Se [mislykket levering](guide:missed-delivery) og [uavhentede pakker](guide:uncollected-parcel).

## Shouwu-pakke kommer ikke frem eller sporing står stille

**`Not Found`.** Shouwu gir fire årsaker: det har ikke tatt imot pakken ennå, ikke skannet den ennå, nummeret er feil, eller pakken ble sendt for så lenge siden at sporingen er borte. Ifølge Shouwu tar behandlingen vanligvis noen dager. Peek viser «Waiting for Shouwu International» og fortsetter å sjekke. Hvis Shouwu fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart for det, viser Peek «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.» Sjekk nummeret tegn for tegn; hvis ingenting dukker opp etter noen dager, spør selgeren.

**Står fast på `Preparing`, `Shipment information received` eller `Carrier received the shipment`.** Shouwu har ikke pakken ennå, eller har ikke sendt den fra lageret. Spør selgeren når den ble levert inn.

**Står fast i tollen.** Etter `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` eller `已落地，清关提货中` venter den på tollen i landet ditt. På EU-linjene ilegges varer kjøpt på nett utenfor EU nå €3 i toll per produkttype i pakker verdt opptil €150 (siden 1. juli 2026) og EUs håndteringsgebyr på €2 per produkttype uansett verdi (siden 1. november 2026); Shouwus linjesider sier ikke hvem som betaler dem. Hvis du blir bedt om importavgifter, se [pakker som holdes i tollen](guide:customs).

**Ingenting etter `Delivery to local courier`.** Budtjenesten har den, men Shouwus sporing gir ikke budtjenestens nummer. Be selgeren om budtjenestens nummer og lim det inn i Peek. Mer i [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating) og [sporing av pakke fra Kina](guide:tracking-from-china).

**Levert, men ingenting kom.** Shouwus linjevilkår sier at når budtjenestens side viser en levering som aldri kom frem, hjelper Shouwu til med å undersøke saken men betaler ingenting. Spør derfor budtjenesten først og deretter selgeren. I USA tar USPS imot et Missing Mail-søk fra avsender eller mottaker fra 7 dager etter sending. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller skadet.** Selgeren er Shouwus kunde, og etter Shouwus linjevilkår må selgeren reklamere innen 30 dager fra Shouwu sendte pakken. For en pakke uten leveringsskanning etter at Shouwus lager tok den imot, betaler Shouwu deklarert verdi pluss fraktkostnaden, maksimalt 200 yuan per sending, og ingenting for skader under transport. Be derfor butikken eller markedsplassen om refusjon eller en ny pakke, og ikke vent. Se [tapte pakker](guide:lost-parcel).

## Shouwu kontaktnummer og kundeservice

Slik den ble lest 30. oktober 2026, er Shouwus nettsted, www.sedel.com, på kinesisk og laget for selgere som bestiller sendinger. Det lister opp mobilnumre til hovedkontoret i Shanghai og fem filialer, en QQ-chatlenke og WeChat-koder. Det finnes ingen e-postadresse, intet kontaktskjema, ingen kontakt på engelsk og ingenting for mottakere. Sporingen oppgir ingen kontakt i det hele tatt.

For bestillingen din, spør selgeren: den bestilte pakken hos Shouwu og sender inn kravene. For selve leveringen, spør budtjenesten i landet ditt.

## Spor en Shouwu-pakke med Peek

[Peek](/) gjenkjenner et Shouwu-nummer på formen: SWECN, tolv sifre og YQ, som ingen annen transportør i katalogen bruker, og spør Shouwus sporing med det. Ingen konto, postnummer eller telefonnummer trengs.

Peek henter pakkens fase fra Shouwus status som i tabellene over, og viser mottakerlandet og hver skanning med sted, noe Shouwus side utelater. Et sted som inneholder et siffer, som et postnummer, utelates. Shouwu gir intet leveringsestimat, så Peek viser ingen forventet leveringsdato.

Uten en navngitt budtjeneste viser Peek ingen linje «Delivery with» og overfører ikke pakken til budtjenesten, heller ikke når historikken videreformidler iMiles linjer. Har du budtjenestens nummer, legg det til i Peek som en egen pakke.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 lokal tid den dagen pakken går ut til levering, mens Shouwus egen sporing svarer; ellers hver time. Gjennom sporingstjenester sjekker det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen under samme vilkår. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Det kan varsle deg om hver skanning, bare viktige trinn (levering, henting, toll, mislykkede forsøk og returer) eller «Delivery only». Det kan ikke kontakte Shouwu eller selgeren for deg.

## Spørsmål om Shouwu-sporing

### Hva er Shouwu International (守务国际)?

Et logistikkselskap i Shanghai, 上海守务国际物流有限公司, som sender pakker for grensekryssende nettbutikker. Det opplyser at det startet i 2018 som luftfraktspeditør og gikk over til e-handelslinjer til Europa og USA i 2019.

### Hvor kan jeg spore en Shouwu-pakke?

I feltet over, eller på Shouwus engelske sporing på admin.shshouwu.com. Bruk hele SWECN…YQ-nummeret.

### Hvem leverer Shouwu-pakker i Storbritannia og USA?

En lokal post eller budtjeneste: Shouwus linjesider nevner Royal Mail, Yodel og Evri i Storbritannia, og hovedsakelig USPS i USA. For Irland, Canada og Australia nevner det ingen, så spør selgeren.

### Hvor lang tid tar Shouwu på å levere?

Det kommer an på linjen selgeren valgte. Shouwus veiledende tider er 5 til 8 arbeidsdager på standardlinjen til Storbritannia, 10 til 12 på britisk økonomi, 6 til 8 på amerikansk standard og 8 til 12 på amerikansk økonomi. I EU er de 4 til 7 arbeidsdager til Tyskland og Frankrike, 4 til 8 til Nederland og Sverige og 10 til 12 til Italia.

### Hvem kontakter jeg om en manglende Shouwu-pakke?

Selgeren du bestilte fra: den bestilte pakken hos Shouwu og kan reklamere innen 30 dager etter sending. Shouwu oppgir ingen kontakt for mottakere.

:::sources
- [Shouwu International: 守务国际包裹追踪 (pakkesporing)](https://admin.shshouwu.com/track.html) – engelsk sporing, 40 numre, statuser og forklaringer, skanninger uten steder, «Copy Link», «Not Found»
- [Shouwu International: 首页 (forside)](http://www.sedel.com/) – kontaktliste, QQ-chat, firmanavn
- [Shouwu International: 关于我们 (om oss)](http://www.sedel.com/about-us.html) – 2018 og 2019, direkte partnere
- [Shouwu International: 主营线路 (hovedlinjer)](http://www.sedel.com/main-route.html) – linjer per land
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, valg av nummer, 5 til 8 arbeidsdager, ingen retur til Kina, reklamasjoner
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 til 12 arbeidsdager
- [Shouwu International: 英国带电 (UK, batterier)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – hovedsakelig Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – hovedsakelig USPS, 6 til 8 arbeidsdager, ingen retur til Kina, reklamasjoner
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 til 12 arbeidsdager
- [Shouwu International: 德国标快 (Tyskland standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – hovedsakelig DHL, valg av nummer, 4 til 7 arbeidsdager, reklamasjoner
- [Shouwu International: 德国经济 (Tyskland economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – hovedsakelig Hermes, 4 til 7 arbeidsdager
- [Shouwu International: 德国带电 (Tyskland, batterier)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – hovedsakelig DPD, 4 til 7 arbeidsdager
- [Shouwu International: 法国标快 (Frankrike standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – hovedsakelig Colissimo, 4 til 7 arbeidsdager
- [Shouwu International: 荷兰标快 (Nederland standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – hovedsakelig DHL, 4 til 8 arbeidsdager
- [Shouwu International: 瑞典经济 (Sverige economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – hovedsakelig EarlyBird, 4 til 8 arbeidsdager
- [Shouwu International: 意大利经济 (Italia economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni og Poste Italiane, valg av nummer, 10 til 12 arbeidsdager
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 toll fra 1. juli 2026, €2 håndteringsgebyr fra 1. november 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – avsendere eller mottakere, fra 7 dager
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerform, sporing og lenke, statuser, skanningsformuleringer og faser (radene for eksport- og mottakerfortolling, flyplasslasting og overlevering lest siden 9. november, partnerens henting hos selgeren, FedEx' henting fra USA-depotet og skipets avgang fra Kina siden 14. november, FedEx' egne skanninger og DHLs levering til bedrift siden 15. november), iMiles linjer videreformidlet i Italia (også retur til avsender), DPDs linjer, klokker, steder, hva Peek viser
:::
