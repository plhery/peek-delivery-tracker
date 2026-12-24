---
title: ECMS Express sporing: numre, scanninger og levering
description: Spor en pakke med ECMS Express (易客满): hvordan 16-tegns numrene ser ud, hvad hver scanning betyder, hvem der leverer, og hvordan du kontakter ECMS.
slug: ecms-express-sporing
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, også ECMS Global) er et internationalt ekspresfirma, der sender pakker for webshops. Hvis en butik har sendt din ordre med ECMS, har dit nummer 16 tegn og starter med EC, ES, AP eller AX: indsæt det i feltet ovenfor. ECMS transporterer pakken over grænsen og gennem tolden, hvorefter et lokalt fragtfirma leverer den.

## ECMS Express-sporingsnummer: sådan ser det ud

ECMS' numre er på 16 tegn: EC, ES, AP eller AX, derefter tre til fem bogstaver og tal for resten. Med opdigtede tegn:

| Nummer | Hvad det er |
| --- | --- |
| `ECLAX48291057364` | EC, tre bogstaver og elleve cifre: et ECMS-nummer. |
| `ECSZXA4829105736` | EC, fire bogstaver og ti cifre: også ECMS. |
| `ECSZXAB482910573` | EC, fem bogstaver og ni cifre: også ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | De samme opbygninger, som starter med ES, AP eller AX. |
| `ECLAX4829105736` | Kun 15 tegn: ikke ECMS' format. Tjek om et ciffer mangler. |

Ingen anden transportør i Peeks katalog bruger disse opbygninger. Mellemrum og små bogstaver er ligegyldige i Peek.

**Hvor du finder det.** ECMS trykker nummeret på fragtbrevet på pakkens label, og butikken sender det videre i sin forsendelsesmail eller på din ordreside. Kan du ikke finde det, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Et sporingslink.** Et link til ECMS' sporing, der slutter med `?number=` og et nummer, udfylder nummeret og åbner billedkontrollen. Andre ECMS-links bærer nummeret efter `orderNumber=` eller `trackingno=`. Du kan indsætte hvilket som helst af dem i Peek: den finder selv ECMS-nummeret i linket.

## Forklaring af ECMS Express-sporingsstatusser

ECMS' sporing beder dig først om at bestå en billedkontrol ("Security verification"). Derefter opsummerer den pakken med en af otte betegnelser, fra Shipment Information Received til Delivered eller Exception, og viser scanningerne med den nyeste først, med dato, klokkeslæt og sted. Peek viser hver scanning med ordlyden fra ECMS' optegnelse. I den rækkefølge en pakke modtager dem:

| ECMS skriver | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Butikken har sendt pakkens oplysninger til ECMS. ECMS har ikke pakken endnu. | "Label created" |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS har modtaget de papirer, tolden kræver, eller har kontrolleret modtagerens id. Stadig ikke en scanning af selve pakken. | "Label created" |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | ECMS' lager i begyndelsen af rejsen har pakken: den første rigtige scanning. | "Received by carrier" |
| `Parcel has arrived at export distribution warehouse` | På ECMS' eksportlager samme dag som den første scanning. | "In transit" |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Pakken har forladt det lager. | "In transit" |
| `Flight departure`, `Flight arrival` | Flyet er lettet og derefter landet. | "In transit" |
| `Arriving notification received from terminal` | Lufthavnens fragtterminal melder, at flyets last er ankommet. | "In transit" |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS' lager ved ankomstlufthavnen: pakken ankommer før importtolden og forlader det igen, når toldbehandlingen er færdig. | "In transit" |
| `Shipment started customs clearance process.` | Tolden i modtagerlandet er i gang med at toldbehandle den. | "At customs" |
| `Shipment completed customs clearance process.` | Importtolden har frigivet den. | "In transit" |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | På anlægget i modtagerlandet, hvor pakken vejes og venter på det lokale fragtfirma. | "In transit" |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS overdrager pakken til det lokale fragtfirma, som leverer den. Dets nummer kan begynde at fremgå nu. | "In transit" |
| `Return to origin` | Et problem på modtageranlægget, ikke altid en returnering: i historikken i Peeks kode overtog det lokale fragtfirma pakken dagen efter, og leveringen fortsatte. | "Needs attention" |
| `Local carrier has accepted package for final delivery` | Det lokale fragtfirma har modtaget pakken. | "In transit" |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Undervejs i det lokale fragtfirmas netværk, som ECMS videresender det. Den anden linje kan dukke op igen på senere dage. | "In transit" |
| `Shipment is out for delivery.` | Ude til levering. | "Out for delivery" |
| `Available for pickup` | Det lokale fragtfirma opbevarer pakken klar til afhentning. | "Ready for pickup" |
| `Shipment delivered to customer` | Leveret. | "Delivered" |

**På kinesisk.** Nogle historikker angiver disse trin på kinesisk, og Peek giver dem samme stadie som deres engelske modstykker: `发货预报已收到，正在等待货物到达我们的始发站仓库` (oplysninger modtaget, venter på pakken), `干线航班起飞` og `干线航班已到达` (fly afgået, landet), `货物已进入清关流程` (i tolden), `货物已清关放行` (frigivet), `货物已到达目的站仓库` (på modtagerlageret) og `货物出库前往配送中心安排最终派送` (på vej til det lokale fragtfirma).

**Tidspunkter.** ECMS giver sine egne scanninger klokkeslættet og UTC-forskydningen for den station, der foretog dem, og Peek læser dem sådan. Det lokale fragtfirmas scanninger, som ECMS videresender, har forskydningen nul: Peek læser dem som UTC, medmindre en scanning fra det feed i så fald falder mere end ti minutter efter, at ECMS registrerede den; i så fald læser Peek feedets tidspunkter som lokal tid, dateret efter stedet. En flylinje (`Flight departure`, `Flight arrival`) stemplet præcis ved midnat angiver kun flyets dag og vises i Peek som den dag uden klokkeslæt. Se også [sporing af en pakke fra Kina](guide:tracking-from-china).

## Hvem leverer pakker fra ECMS Express

Til det sidste stykke siger ECMS, at det samarbejder "med betroede lokale fragtfirmaer". Sporingen kan nævne dette fragtfirma i en boks kaldet "Last Mile Delivery" som "LM Provider", med firmaets eget nummer under "LM Tracking No." og et link "Track with …". I historikkerne i Peeks kode er det lokale fragtfirma i USA [SpeedX](carrier:speedx), hvis scanninger ECMS videresender som `Parcel in transit during last mile delivery`.

**Hvor lang tid det tager.** ECMS siger, at det afhænger af afsendelsesland, destination og tjeneste. Fra USA angiver servicesiden 3 til 6 hverdage til Storbritannien, 3 til 11 til Canada, 3 til 8 til Australien og 4 til 8 til EU.

**Leveringsforsøg og afhentning** følger det lokale fragtfirmas regler, så spørg det firma: ECMS offentliggør ingen regler for modtagere. Se [mislykket levering](guide:missed-delivery).

## ECMS Express-pakke kommer ikke frem eller sporing sidder fast

**"We could not find a shipment for this tracking number."** ECMS' sporing kender ikke nummeret: en tastefejl, eller også har butikken ikke sendt oplysningerne til ECMS endnu. Peek viser "Waiting for ECMS Express" og bliver ved med at tjekke. Tjek nummeret; sker der intet efter et par dage, så spørg sælgeren, om pakken virkelig er afsendt. Hvis ECMS stadig ikke kender nummeret efter to dage, og ingen sporingstjeneste heller finder det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op.

**Sidder fast på `Virtual Manifest has been received`.** ECMS har oplysningerne, men ikke pakken. Spørg butikken, hvornår den indleverede pakken.

**Sidder fast i tolden.** Efter `Shipment started customs clearance process.` venter pakken på tolden i dit land. ECMS' FAQ oplyser, at modtageren ved DDU- eller DAP-forsendelser muligvis skal betale told og afgifter før levering; ved DDP-forsendelser betaler afsenderen dem normalt på forhånd. ECMS’ britiske supportside tilføjer, at ECMS ikke leverer, før told og afgifter er betalt, og begynder at returnere pakken, hvis betalingen ikke er modtaget inden 30 dage. Hvis du bliver bedt om at betale, så se [pakker tilbageholdt i tolden](guide:customs).

**Intet efter `Shipment is tendering to third party carrier for final delivery.`** Det lokale fragtfirma har pakken eller får den snart, og dets egen sporing kan være foran ECMS'. Find dets navn og nummer i ECMS' boks "Last Mile Delivery", og tilføj også det nummer i Peek, medmindre Peek allerede følger pakken der. Mere i [hvorfor sporingen stopper med at opdatere](guide:tracking-not-updating).

**Leveret, men intet er kommet.** Spørg det lokale fragtfirma, hvor pakken blev lagt, og giv derefter sælgeren besked. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet, beskadiget eller forkerte varer.** ECMS' FAQ henviser dig til butikken eller sælgeren for ombytning eller tilbagebetaling. Kun afsenderen kan indgive krav til ECMS, skriftligt inden for 30 dage efter at ECMS tog imod pakken, så giv butikken besked hurtigt. Se [bortkomne pakker](guide:lost-parcel).

**Returneret.** ECMS' årsager omfatter forbudte eller begrænsede varer, forkerte eller ufuldstændige forsendelsesoplysninger, toldproblemer, ubetalt told og moms samt en modtager, der ikke kan gennemføre toldtrinene. Linjen `Return to origin` alene er ikke bevis på en returnering: følger der ingen scanninger fra det lokale fragtfirma inden for et par dage, så spørg sælgeren. Se [returneret til afsender](guide:returned-to-sender).

**Annullering eller ændring af ordren.** Det kan ECMS ikke: det er kun transportøren. Spørg sælgeren.

## ECMS Express kontaktnummer og kundeservice

ECMS' side Contact Us viser disse numre for engelsktalende lande uden tidszone for åbningstiderne. Canada og Irland har ikke deres egen opføring.

- **USA**: +1 626 956 5388, customerserviceus@ecmsglobal.com, mandag til fredag, 09:00 til 18:00.
- **Storbritannien**: 01753 528888, cs.uk@ecmsglobal.com, mandag til fredag, 08:30 til 17:00.
- **Australien**: +61 2 8317 6262, cs.au@ecmsglobal.com, mandag til fredag 11:00 til 20:00, lørdag 11:00 til 15:00.
- **Beskedformular**: "Shipment Support" som henvendelsestype med et felt til sporingsnummeret. Hver region har også en e-mailadresse.

## Spor en ECMS Express-pakke med Peek

[Peek](/) genkender et ECMS-nummer ud fra formen og spørger ECMS' sporing med det. Der kræves hverken konto, postnummer eller telefonnummer.

ECMS' billedkontrol er et plus- eller minusstykke med encifrede tal. Peek aflæser det selv og prøver, hvis det mislykkes, én gang til med et nyt billede. Svarer ECMS stadig ikke, spørger Peek i mellemtiden sporingstjenester og viser den historik, de har, med deres egne ord.

Peek viser statussen, hver scanning med by, region og land samt destinationslandet, nyeste først, med alle tidspunkter i din enheds tidszone; på peektracker.com og i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og navnet på den. Den udelader butikkens reference og eventuelle betalingslinks i ECMS' optegnelse og viser hverken vægt eller forventet leveringsdato.

Når ECMS' optegnelse nævner et lokalt fragtfirma, Peek kender, viser Peek "Delivery with" det firma, med dets nummer når ECMS' scanninger giver et. Så længe det firma kun har forhåndsmeldingen om pakken uden egen scanning, vises i stedet "Announced to …, not received yet". Hvis Peek læser det pågældende firmas egen sporing, spørger den også der, og så snart firmaet viser en scanning, der er mindst lige så ny som ECMS' seneste, følger Peek pakken der og beholder ECMS' scanninger. Ellers kan du tilføje "LM Tracking No." som en selvstændig pakke: Peek følger mere end 5.500 transportører.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 06.00 lokal tid på den dag pakken er ude til levering, så længe ECMS' egen sporing svarer; ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Alene via sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på den dag pakken er ude til levering, mens du har den åben eller notifikationer er slået til. Når først Peek følger pakken hos det lokale fragtfirma, følger den det firmas rytme. Efter to dage uden nyt (12 timer så længe pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give besked om "Every scan", "Important steps" eller "Delivery only". "Important steps" dækker ECMS' toldtrin, `Return to origin`, udbringningen, `Available for pickup` og leveringen, men ikke flyvningerne eller lagerscanningerne. Peek kan ikke kontakte ECMS eller sælgeren for dig.

## Spørgsmål om ECMS Express-sporing

### Hvad er ECMS Express (易客满)?

Et internationalt ekspres- og logistikfirma, grundlagt i 2013, med egne afdelinger i Fastlandskina, Hongkong, Singapore, USA, Storbritannien, Europa, Sydkorea og Japan. Dets kinesiske side angiver firmanavnet som 天津易客满国际物流有限公司.

### Hvor kan jeg spore en ECMS Express-pakke?

I feltet ovenfor, eller på ECMS' side "Track Your Shipment" på ecmsglobal.com, når du har bestået billedkontrollen.

### Hvem leverer ECMS Express-pakker i mit land?

Et lokalt fragtfirma, som ECMS samarbejder med, og som ECMS' sporing kan angive under "LM Provider". I historikkerne i Peeks kode er det SpeedX i USA; for andre lande kan du tjekke den boks eller spørge sælgeren.

### Hvad betyder "Shipment is tendering to third party carrier for final delivery"?

ECMS overdrager din pakke til det lokale fragtfirma, som leverer den, og dets nummer kan derefter dukke op under "LM Tracking No." på ECMS' sporing. Peek viser "In transit".

### Hvem kontakter jeg om en bortkommet ECMS Express-pakke?

Sælgeren først: ECMS' FAQ henviser modtagere til butikken for tilbagebetaling og erstatning, og kun afsenderen kan indgive krav til ECMS. For selve leveringen spørger du det lokale fragtfirma; ECMS angiver telefonnumre i USA, Storbritannien og Australien.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – ekspres til webshops
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – grundlagt i 2013
- [易客满: 关于我们 (om os)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, egne afdelinger, firmanavn
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokale fragtfirmaer til det sidste stykke, leveringstider fra USA
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – billedkontrol, opsummerende ord, scanninger, boksen "Last Mile Delivery", ikke-fundet-besked, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – fragtbrev, told og afgifter, returneringer, annullering, bortkomne pakker, krav fra afsenderen inden for 30 dage
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionale telefonnumre og åbningstider, beskedformular
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – ingen levering, før told og afgifter er betalt, returnering efter 30 dage uden betaling
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, nummerformater, links, billedkontrol og nyt forsøg, scanningstekster på engelsk og kinesisk og deres stadier, tider, steder, det lokale fragtfirma og dets nummer, hvad Peek udelader, sporingstjenester
:::
