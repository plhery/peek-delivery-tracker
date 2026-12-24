---
title: 17FEIA-sporing: FEI…YQ-numre, statuser og levering
description: Spor en 17FEIA-pakke (一起飞) fra Kina: 17-tegns FEI…YQ-format, "Awaiting carrie scan" og tollstatuser, overlevering til DPD/DHL/FedEx og kundestøtte.
slug: 17feia-sporing
published: 2026-12-05
updated: 2026-12-25
---

Spor en pakke fra 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) fra Kina ved å lime inn det 17-tegns `FEI…YQ`-nummeret (`FEI`, to bokstaver som `SZ`, ti sifre og `YQ`) i feltet over eller på www.17feia.com. 17FEIA sender ut pakker fra lagrene sine i Shenzhen eller Shanghai, fortoller dem ved import og overleverer leveringen til en lokal partner — når registreringen nevner DPD Germany, DHL eller FedEx med et partnernummer, følger Peek overleveringen automatisk.

## 17FEIA-sporingsnummer: hvordan det ser ut

Peek kjenner 17FEIAs numre som FEI, to bokstaver, ti sifre og YQ: 17 tegn til sammen. For avganger fra Shenzhen er de to bokstavene etter FEI alltid SZ. Alle eksempler nedenfor er oppdiktede:

| Nummer | Hva det er |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, to bokstaver, ti sifre og YQ: et 17FEIA-nummer. Peek angir 17FEIA ut fra nummeret alene. |
| `FEISZ482910573YQ` | Bare ni sifre: ikke 17FEIAs form. Sjekk om et siffer mangler. |
| `FEISZ4829105736AB` | To andre bokstaver enn YQ til slutt. Peek angir ikke 17FEIA ut fra nummeret alene, men spør 17FEIAs sporing om den har pakken. |
| `HHWKG4829105736YQ` | YQ, men HHW foran: et [HuaHan Logistics](carrier:huahan)-nummer. |

I Peek spiller små bokstaver, mellomrom og bindestreker ingen rolle.

**Hvor du finner det.** I forsendelses-e-posten, på bestillingssiden din eller på kontoen hos en videresender hvis du brukte en. Se ellers [hvordan finne sporingsnummeret ditt](guide:find-tracking-number). Senere kan 17FEIAs registrering også gi Peek den leverende transportørens eget nummer.

## Sporingsstatuser hos 17FEIA forklart

17FEIAs registrering gir de fleste linjer en kort etikett på kinesisk og en tekstlinje, nyeste først. Peek viser den engelske teksten og leser trinnet fra etiketten. 17FEIAs egne linjer i den rekkefølgen en pakke vanligvis møter dem:

| 17FEIA sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Item information received.` | 17FEIA har pakkens opplysninger, ikke selve pakken. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | På vei til 17FEIAs lager, som ikke har den ennå. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIAs lager i Shenzhen eller Shanghai har pakken. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Lageret venter på at 17FEIAs kunde, som bestilte forsendelsen, bekrefter bestillingen. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Bestillingen er bekreftet. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Pakken har forlatt lageret. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Pakken eksportdeklareres i Kina, et rutinetrinn før flyet. Tollen holder den ikke tilbake, og det er ikke ditt lands toll. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Flyet har lettet fra Kina. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Et stopp på veien, deretter neste fly. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Landet der pakken fortolles ved import. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | En tollspeditør tok forsendelsen til lageret sitt for fortolling. Ikke en levering til deg. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Importtollen kontrollerer den. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Etter at flyet landet i fortollingshavnen, inspiserer importtollen forsendelsen og har ennå ikke frigitt den. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Importtollen slapp den gjennom. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Innlevert på den leverende transportørens depot. Den transportørens første skanning kommer som neste trinn ("carrie" er sporingens stavemåte). | "In transit" |

**To linjer som ikke endrer noe.** `Estimated departure date:` etterfulgt av en dato er en plan skrevet før flyet, ikke en skanning: Peek utelater den. `Flight delayed.` (`航班延误`) betyr at flyet er forsinket: Peek beholder statusen fra linjen før.

**Fremdriftslinjen.** 17FEIAs sporingsside viser også en fremdriftslinje fra 仓库收货 (lagermottak) gjennom 飞机起飞 (flyet tok av) og 飞机落地 (flyet landet) til 成功签收 (kvittert). Peek kopierer ikke fremdriftslinjen, men viser en linje merket 成功签收 som "Delivered".

**Den leverende transportørens linjer.** Etter overleveringen kan 17FEIAs sporing sende videre den leverende transportørens skanninger, merket 运输途中 (underveis), med den transportørens ord og sted, som DHLs `The international shipment has been processed in the export parcel center`. Peek leser dem ut fra ordene: et mottak forblir "In transit", mens ute til levering eller levert flytter statusen videre.

**Hvorfor klokkeslettene ser ut til å være i uorden.** Lagertrinnene i Kina går etter Beijing-tid (UTC+8), 8 timer foran London og 13 foran New York om vinteren. Den leverende transportørens skanninger går etter lokal tid. Fly- og tollinjene nevner ikke noe sted, og tidssonen 17FEIA gir dem er ikke alltid deres egen. Følg rekkefølgen på linjene.

## Hvem som leverer 17FEIA-pakker

Etter importtollen overleverer 17FEIA pakken til en transportør som bringer den videre til deg. På [17feia.com](https://www.17feia.com/) reklamerer 17FEIA med levering på ned til 7 dager i Europa, 6 dager i Storbritannia og 12 dager i USA.

**Hva Peeks kode viser.** Peek kjenner tre navn som 17FEIA gir sine partnere: DPD-DE for [DPD Germany](carrier:dpd-de), DE-DHL for [DHL](carrier:dhl) i Tyskland og FEDEX-GROUND for [FedEx](carrier:fedex). Den leser fem destinasjoner i 17FEIAs registrering: Tyskland, Frankrike, Nederland, Polen og USA. Én historikk i Peeks kode viser at DHL i Tyskland tar imot en pakke på vei til Frankrike for å overlevere den til selskapet som leverer der.

**Mislykket levering.** Forsøk og henting følger den leverende transportørens regler: spør den med dens eget nummer. Se [mislykket levering](guide:missed-delivery).

**Toll i EU.** Varer kjøpt på nett fra land utenfor EU bærer en tollavgift på €3 per varelinje på pakker med verdi opptil €150 siden 1. juli 2026 og et EU-håndteringsgebyr på €2 per varelinje, uansett verdi, siden 1. november 2026. En varelinje er varene som deler tollklassifisering, beskrivelse og, der det kreves, opprinnelse. Peek kunne ikke sjekke hvordan disse belastes på en 17FEIA-pakke: spør selgeren eller videresenderen om prisen din inkluderte dem. Andre steder avhenger det du skylder av landet ditt. Mens importtollen inspiserer forsendelsen og ikke har frigitt den, står det `Customs inspection in Progress, Release Pending.` i 17FEIAs registrering. Se [pakker holdt i tollen](guide:customs), og før du betaler etter en SMS eller e-post, [svindel-SMS om levering](guide:delivery-scam-texts).

## 17FEIA-pakke oppdateres ikke, tapt eller returnert

17FEIA jobber for den som bestilte forsendelsen: selgeren, eller videresenderen du brukte. For en forsinket, tapt, skadet eller returnert pakke bør du kontakte dem først.

**Nummeret ikke funnet.** For et nummer den ikke kjenner, viser 17FEIAs sporing ingen fremgang. Pakken viser "Waiting for 17FEIA" og Peek fortsetter å sjekke. Hvis 17FEIA fortsatt ikke kjenner nummeret to dager senere og ingenting annet har svart på det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. Sjekk nummeret mot forsendelsesmeldingen: FEI, to bokstaver, ti sifre, YQ.

**Står fast på `The order has information pending customer confirmation.`** Hvis du brukte en videresender, sjekk kontoen eller meldingene dine der. Spør ellers selgeren.

**Stille etter flyet.** Etter `Flight has departed.` kan det gå dager uten noe nytt. Etter fire dager uten ny linje merker Peek pakken med dagen for den linjen ("No tracking update since Mon 12 Oct"). Se [hvorfor sporingen slutter å oppdateres](guide:tracking-not-updating) og [sporing av pakker fra Kina](guide:tracking-from-china).

**Levert, men ingenting kom.** Sjekk rundt boligen din og spør naboer, deretter den leverende transportøren og selgeren. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt eller returnert.** Be selgeren eller videresenderen om refusjon eller en ny pakke. Se [tapte pakker](guide:lost-parcel) og [returnert til avsender](guide:returned-to-sender).

## Kontakt og kundeservice hos 17FEIA

På [17feia.com](https://www.17feia.com/) oppgir 17FEIA (per 23. desember 2026) telefon `400-880-9976`, et kinesisk servicenummer, e-post `info@17feia.com` og kontoradressen i Shanghai: `上海市闵行区中春路7001号明谷科技园G栋7层`. Om bestillingen din bør du spørre selgeren eller videresenderen som bestilte forsendelsen: de er 17FEIAs kunder. Om leveringen bør du spørre den leverende transportøren.

## Spor en 17FEIA-pakke med Peek

[Peek](/) angir 17FEIA med én gang ut fra et FEI…YQ-nummer ("Detected carrier"): ingen annen transportør Peek følger bruker denne formen. En lenke til 17FEIAs sporingsside med nummeret etter `orderNumber=` fungerer også. Verken postnummer eller konto trengs.

For et hvilket som helst annet nummer, som den leverende transportørens, lim det inn likevel: Peek følger mer enn 5 500 transportører. Når formen passer flere transportører, men ingen med sikkerhet, viser Peek "Checking tracking services…" mens den spør rundt; når den ikke passer noen, slår Peek det opp så snart du legger det til. For å velge transportør selv, trykk på "Change" og søk etter 17FEIA, Feia eller 一起飞, eller bruk "Change carrier" på en pakke du allerede har lagt til. Peek spør bare 17FEIA om numre bestående av FEI, to bokstaver, ti sifre og to bokstaver: for et annet nummer sier linjen at 17FEIA "doesn’t issue numbers like this one".

Peek viser statusen, hver linje på 17FEIAs engelsk med stedet sitt der det oppgis, og mottakerlandet. Den leser lagertrinnene etter Beijing-tid og den leverende transportørens skanninger etter lokal tid for stedet deres, og viser klokkeslett i enhetens tidssone. Fly- og tollinjene nevner ikke noe sted, så Peek bruker klokken fra linjene rundt dem: Beijing-tid til en linje sier at flyet ankom, deretter den leverende transportørens klokke hvis 17FEIA sender videre skanningene dens, ellers klokken i landet ditt. Disse klokkeslettene kan være noen timer feil. Peek utelater fremdriftslinjen, opprinnelsen, postnumre og vekten. 17FEIA gir ingen forventet leveringsdato, tjenestenavn, avsender- eller mottakeropplysninger eller leveringsbevis.

Når 17FEIA navngir DPD Germany, DHL eller FedEx med et nummer i den transportørens form, sier pakkekortet det ("Delivery with DPD Germany", for eksempel) og viser det nummeret etter 17FEIAs. Mens den transportøren bare har forhåndsmeldingen om pakken, uten noen egen skanning, sier kortet i stedet "Announced to …, not received yet". Så snart den transportøren viser en skanning som er minst like fersk som 17FEIAs nyeste, følger Peek pakken der og beholder 17FEIAs historikk. Når 17FEIAs sporing ikke kan nås, spør Peek sporingstjenester i stedet og viser deres historikk, med deres ord.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 lokal tid den dagen pakken går ut til levering, så lenge 17FEIAs egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Etter to dager uten nytt (12 timer mens pakken fortsatt viser "Label created" eller "Received by carrier") sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på "Label created". Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan varsle deg ved "Every scan", "Important steps" eller "Delivery only"; "Important steps" inkluderer toll i fortollingshavnen, ikke eksportdeklarasjonen i Kina. Peek kan ikke kontakte 17FEIA, selgeren eller videresenderen din for deg.

## Spørsmål om 17FEIA-sporing

### Hva er 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) er et kinesisk grenseoverskridende logistikkselskap som mottar pakker på lagrene sine i Shenzhen eller Shanghai, sender dem til utlandet med fly eller lastebil og overleverer dem til en lokal transportør etter importtollen. Fraktbrevene har 17 tegn: `FEI`, to bokstaver, ti sifre og `YQ`.

### Hvor kan jeg spore et FEI…YQ-nummer?

Lim inn hele det 17-tegns `FEI…YQ`-nummeret (eller en `17feia.com`-lenke med `orderNumber=`) i feltet over i Peek, som gjenkjenner 17FEIA umiddelbart, eller slå det opp direkte på www.17feia.com.

### Hva betyr "Arrived at delivery hub，Awaiting carrie scan." i 17FEIA-sporing?

Importtollen er ferdig og 17FEIA har levert pakken på den lokale leveringstransportørens depot ("carrie" er 17FEIAs stavemåte), i påvente av den transportørens første skanning. Når den lokale transportøren har skannet den, kan dens sporing oppdateres foran 17FEIAs.

### Hvem leverer 17FEIA-pakker etter tollen?

Den lokale transportøren som 17FEIA overleverer pakken til etter importfortolling. Peeks kode gjenkjenner overleveringer til DPD Germany (`DPD-DE`), DHL i Tyskland (`DE-DHL`) og FedEx (`FEDEX-GROUND`) når 17FEIAs registrering omfatter den transportøren og nummeret; spør ellers selgeren eller videresenderen.

### Hvem kontakter jeg hvis 17FEIA-pakken min sitter fast eller mangler?

Kontakt selgeren eller videresenderen som bestilte forsendelsen: de er 17FEIAs kunde (på nettstedet står telefon `400-880-9976` og e-post `info@17feia.com`). Når en lokal transportør har skannet pakken, kontakter du den transportøren om leveringen.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollavgift per varelinje opptil €150 siden 1. juli 2026, €2 EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per varelinje uansett verdi, hva en varelinje er
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navn, nummerform og avganger fra Shenzhen, sporing og lenke, etiketter, linjer og trinn (inkludert tollinspeksjonen), fremdriftslinje, lagre, klokker, partnere, destinasjoner, hva Peek leser, overleveringen
:::
