---
title: Spor WanbExpress: WNB…YQ-numre, statusser og levering
description: Spor en WanbExpress-pakke (Wanb Express / WANB) fra Kina: WNB…YQ-numre, hvad scanninger betyder, lokale bud (iMile, InPost, Poste Italiane) og told.
slug: wanbexpress-spor-pakke
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express eller WANB) er en kinesisk grænseoverskridende transportør, hvis scanninger følger pakker ud af Kina, gennem flyvningen og tolden, før den overdrager dem til lokale transportører som iMile (Tyskland), InPost (Storbritannien) eller Poste Italiane (Italien). Indsæt dit 17-tegns `WNB…YQ`-fragtbrev i feltet ovenfor eller tjek `tracking.wanbexpress.com` (beskyttet med reCAPTCHA) for at se scanninger og det leverende selskabs sporingsnummer.

## WanbExpress-sporingsnummer: sådan ser det ud

WanbExpress' fragtbreve består af WNB, to bogstaver, ti cifre og YQ, 17 tegn i alt. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, to bogstaver, ti cifre og YQ: et WanbExpress-fragtbrev. |
| `WNBKG482910573YQ` | Kun ni cifre: ikke WanbExpress' format. Tjek om der mangler et ciffer. |
| `JSEKG4829105736YQ` | Slutter også på YQ, men begynder med JSE: et [JS Express](carrier:js-express)-nummer. |
| `JXCKG4829105736YQ` | JXC forrest: et [Juxi Express](carrier:juxi-express)-nummer. |

Flere kinesiske speditører afslutter deres fragtbreve med YQ, hver med egne bogstaver forrest: WNB er det, der kendetegner WanbExpress. Mellemrum, bindestreger og små bogstaver betyder ikke noget, når du indsætter nummeret i Peek.

**Hvor du finder det.** Butikken oplyser nummeret i sin forsendelsesmail eller på din ordreside. Kan du ikke finde det, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Et sporingslink.** Et link til WanbExpress' sporing, der ender på `?trackingNumbers=` og et nummer, åbner netop den pakke. WNB-nummeret er delen efter lighedstegnet: kopiér det derfra ind i Peek.

**Et andet nummer.** WanbExpress' sporing kan også vise det nummer, som det leverende selskab bruger til pakken. Det nummer tilhører det andet selskab: slå det op på dets sporing, eller indsæt det i Peek som en særskilt pakke.

## Forklaring af WanbExpress' sporingsstatusser

WanbExpress' scanninger er på engelsk, hver med et tidspunkt og nogle gange et sted. Her er de i den rækkefølge, Peeks kode lister dem:

| WanbExpress skriver | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Butikken har booket pakken og sendt oplysningerne. WanbExpress har ikke pakken endnu. | "Label created" |
| `Parcel received at Shenzhen Sorting Centre.` | Sorteringscentret i Shenzhen i Kina har pakken: den første scanning af selve pakken. | "Received by carrier" |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sorteret og derefter på vej ud fra det center. | "In transit" |
| `Customs declaration completed` | En tolddeklaration for pakken er færdig. Formuleringen siger ikke hvilket lands told, og det er ikke selve fortoldningen: det er `Custom clearance completed`. | "In transit" |
| `Parcel departure in Transit Facility, Parcel Departure` | Den har forladt et transitcenter. | "In transit" |
| `Parcel is leaving Airport, Parcel Leaving Port` | På vej med flyet til modtagerlandet. | "In transit" |
| `Parcel arrives at Airport, Parcel Arrival` | Landet i dit land eller tæt på det. Told kommer bagefter. | "In transit" |
| `Custom clearance completed` | Importtolden har sluppet den igennem. | "In transit" |
| `Parcel received by in JFK01.` | WanbExpress registrerer den som modtaget til sidste strækning. Formuleringen udelader hvem der modtog den. | "In transit" |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | En partners besked med egne ord, videresendt uden WanbExpress-kode: pakken er ikke overdraget til den endnu. | "Label created", eller et senere trin hvis en scanning allerede har flyttet pakken |
| `In transit along Poste Italiane’s logistic network` | På vej til dig gennem den leverende transportørs netværk, her [Poste Italiane](carrier:poste-italiane)s. | "In transit" |
| `Parcel is out for delivery.` | På leveringsruten. | "Out for delivery" |
| `Consignee absent, Consignee could not be found.` | Leveringspartnerens rute fandt ingen. | "Delivery attempted" |
| `Placed in Parcelshop/Parcel locker` | Efter det mislykkede forsøg lagde partneren pakken i en pakkeshop eller pakkeboks, så du kan hente den. | "Ready for pickup" |
| `Parcel has been delivered.(Front door)` | Leveret. `(Front door)` siger, hvor den blev lagt. | "Delivered" |

**Det leverende selskabs scanninger.** Efter flyvningen videregiver WanbExpress' sporing den leverende transportørs egne scanninger med dennes ord, oftest uden WanbExpress-kode. På en pakke til Tyskland viser WanbExpress' historik [iMile](carrier:imile) som leverandør, med hver iMile-linje efter navnet på dets center eller station i 【klammer】:

| iMile skriver | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Received.` | iMiles center i modtagerlandet har pakken. | "In transit" |
| `Arrived.` | På leveringsstationen, depotet der leverer i dit område. | "In transit" |
| `Dispatch task assigned to DA.` | En chauffør (DA, delivery associate) er tildelt ruten, hvilket kan være timer før den begynder. | "In transit" |
| `Shipment out for delivery.` | På leveringsruten. | "Out for delivery" |
| `<Route not completed>` | Ruten sluttede, før chaufføren nåede frem til pakken: ingen dør blev prøvet, så det er en forsinkelse, ikke et forsøg. Pakken går tilbage til leveringsstationen (DS). | "In transit" |
| `Back To DS.` | Tilbage på leveringsstationen (DS). | "Delivery attempted" lige efter ruten (`Shipment out for delivery.`); efter et allerede meldt forsøg en besked, der ikke ændrer noget; efter `<Route not completed>` "In transit" |
| `Scheduled to <2026-11-02> .` | Den dag der er booket til næste rute, efter pakken kom tilbage til stationen. | Beholder den status, den havde |

Andre partneres bevægelser kommer igennem på samme måde. På pakker til USA er `Parcel received by Transit Facility.` sidste-mil-partnerens modtagelse på en transitfacilitet, `In Processing at Transit Facility.` dens sortering når den har pakken, `In Transit to Next Facility.` dens flytning mod faciliteten der leverer, og `Parcel received by local Facility.` den facilitets modtagelse før leveringsruten. `It is currently in transit to the next facility` og `The package is being transferred to the next facility` er en partners flytninger mellem faciliteter efter flyvningen, og `Shipment arrived to sorting centre / Shipment in the sorting centre` er en partners sorteringscenter, der tager pakken ind før sin rute. Peek viser alle syv som "In transit". På en pakke til Storbritannien kan [InPost](carrier:inpost)s linjer komme igennem, før WanbExpress' sorteringscenter har scannet pakken: `Your parcel is on its way to InPost. Please check back for updates`, som Peek viser som "Label created", derefter `We have your parcel. Please check back for updates`, "Received by carrier". `We'll apply your My Account preferences to this parcel delivery` er InPosts besked om, at modtagerens kontoindstillinger gælder, ikke en scanning: Peek beholder den i historikken, men den ændrer ikke trinnet. Det gør `Consignee Contacted` heller ikke — en partners bud der ringer til dig, registreret i samme minut som en rute der ikke fandt nogen.

**Tider.** Hver scannings tid kommer med sin forskydning fra UTC. Peek læser dem sådan og viser dem alle i din enheds tidszone, nyeste først. For pauserne og overdragelserne som pakker fra Kina gennemgår, se [sporing af en pakke fra Kina](guide:tracking-from-china).

## Hvem leverer WanbExpress-pakker

WanbExpress' scanninger følger pakken ud af Kina, gennem tolden og videre til en lokal transportør, der leverer den. WanbExpress' sporing kan nævne den transportør, give dens nummer for pakken og vise et leveringsfoto. Peek udelader leveringsfotoet. Når den kan se, hvem den leverende transportørs nummer tilhører, viser den "Delivery with …" og følger den transportør; ellers kig på WanbExpress' sporing eller spørg sælgeren.

**Hvad Peeks kode viser.** På en pakke til Tyskland viser WanbExpress' historik iMile som leverandør, og én WanbExpress-scanning nævner Poste Italianes netværk. På en pakke til Storbritannien kommer InPosts linjer igennem.

**Leveringsforsøg og afhentning.** Uanset hvem der leverer, gælder dennes egne regler: hvor mange forsøg den gør, om den efterlader et kort, hvor en ikke-leveret pakke venter og hvor længe. Peek fandt ingen WanbExpress-regler for nogen af disse. Når du kender transportøren og dens nummer, tjek dens egen sporing og spørg den, hvordan du ombooker en levering. Se [mislykket levering](guide:missed-delivery).

## WanbExpress-pakke kommer ikke frem eller sporing sidder fast

**Nummeret findes ikke.** Hvis WanbExpress' sporing ikke kender nummeret, viser Peek "Waiting for WanbExpress" og bliver ved med at tjekke. Hvis WanbExpress stadig ikke kender nummeret to dage senere og intet andet har svaret for det, viser Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Tjek nummeret mod sælgerens besked tegn for tegn: WNB, to bogstaver, ti cifre, YQ. Hvis der intet kommer efter nogle dage, spørg sælgeren om pakken virkelig blev sendt.

**Sidder fast på `Shipping Order Created.` eller `Parcel Data Received`.** Butikken har booket forsendelsen, men WanbExpress har ikke scannet pakken endnu. Spørg butikken, hvornår den overdrog pakken.

**Sidder fast efter `Parcel arrives at Airport, Parcel Arrival`.** Pakken venter sandsynligvis på importtold. Ind i EU (f.eks. Tyskland eller Italien) skal varer købt online betale 3 € i told pr. vareslag på pakker til en værdi op til 150 € og, siden 1. november 2026, et EU-håndteringsgebyr på 2 € pr. vareslag uanset værdien. Hvis du bliver bedt om at betale importafgifter, se [pakker tilbageholdt i tolden](guide:customs); hvis den ligger der længe, giv sælgeren besked. Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

**Intet efter `Custom clearance completed`.** Den leverende transportør har pakken eller får den snart, og dens egen sporing kan være foran WanbExpress'. Find dens navn og nummer på WanbExpress' sporing, eller spørg sælgeren hvilken transportør der leverer og under hvilket nummer.

**Levering forsøgt.** Efter en linje som `Back To DS.` lige efter ruten afgør den leverende transportør, hvornår den prøver igen og hvor pakken venter. Spørg den transportør, ikke WanbExpress.

**Leveret, men intet kom.** Kig efter et leveringsfoto på WanbExpress' sporing, spørg derefter den leverende transportør og sælgeren. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Sælgeren bookede pakken hos WanbExpress, så sælgeren eller markedspladsen er den, du skal bede om en refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## WanbExpress telefonnummer og kundeservice

Peek kunne ikke tjekke WanbExpress' hjemmeside, så denne side indeholder ingen kontaktoplysninger for WanbExpress. Sælgeren bookede pakken hos WanbExpress og er den, du skal spørge om din ordre, og markedspladsen hvis sælgeren ikke svarer. For selve leveringen skal du spørge den leverende transportør.

## Spor en WanbExpress-pakke med Peek

[Peek](/) genkender et WanbExpress-nummer på dets form: WNB, to bogstaver, ti cifre og YQ, som ingen anden transportør i kataloget bruger, og spørger WanbExpress' sporing udelukkende med det nummer. Ingen konto, postnummer eller telefonnummer er påkrævet.

WanbExpress' sporing svarer ikke, før Googles reCAPTCHA har tjekket, at en person spørger, så Peek spørger den fra en browser. Når sporingen stadig ikke svarer, skifter Peek til sporingstjenester og viser den historik, de har, med deres ord. Den historik kan halte bagefter WanbExpress' egen.

Fra WanbExpress' sporing viser Peek statussen, hver scanning med dens sted samt afsender- og modtagerland på WanbExpress' registrering. Når den registrering markerer pakken som undervejs, ude til levering eller leveret, går Peek ud fra det, selv hvis den seneste scannings ord siger mindre. Peek viser ingen forventet leveringsdato.

Peek udelader de leveringsfotos og den modtageradresse, som WanbExpress' sporing kan vise. Når WanbExpress' sporing giver den leverende transportørs nummer og Peek kan se, hvem det tilhører, kan Peek vise "Delivery with …" og følge pakken på den transportørs sporing; ellers tilføj også dens nummer i Peek for dennes egne scanninger. Peek følger over 4.500 transportører.

Mens du har pakken åben, eller på dens leveringsdag med beskeder slået til, og WanbExpress' sporing svarer, tjekker Peek op til hvert 10. minut og op til hvert 2. minut fra kl. 06.00 efter WanbExpress' ur den dag, pakken går ud til levering (hvert 5. når tjekket åbner en browser); ellers hver time. Mens sporingstjenester svarer i stedet, tjekker den hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag, mens du har den åben eller beskeder er slået til. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked om hver scanning, kun vigtige trin eller "Delivery only". "Important steps" (levering, afhentning, told, mislykkede forsøg og returneringer) dækker leveringsruten, et mislykket forsøg og leveringen, men ikke WanbExpress' toldlinjer, som Peek tæller som "In transit". Peek kan ikke kontakte WanbExpress eller sælgeren for dig.

## Spørgsmål om WanbExpress-sporing

### Hvad er WanbExpress (Wanb Express / WANB)?

En kinesisk grænseoverskridende transportør, også kaldet Wanb Express, WanBang Express eller WANB. I Peeks kode begynder dens scanninger på et sorteringscenter i Shenzhen, dækker flyvningen og tolden og fortsætter med den lokale transportørs scanninger i dit land.

### Hvor kan jeg spore en WanbExpress WNB…YQ-pakke?

Indsæt det fulde 17-tegns `WNB…YQ`-nummer (`WNB`, to bogstaver, ti cifre, `YQ`) i feltet ovenfor eller på tracking.wanbexpress.com, som bruger Google reCAPTCHA og også kan vise den leverende transportørs navn og nummer.

### Hvad betyder "Customs declaration completed" hos WanbExpress?

At en tolddeklaration for din pakke er færdig — det er ikke importfortoldning endnu, som vises som `Custom clearance completed`. Peek viser begge linjer som "In transit".

### Hvem leverer WanbExpress-pakker i Tyskland, Storbritannien, Italien eller USA?

En lokal transportør, som WanbExpress' sporing kan nævne sammen med et andet sporingsnummer. Peeks kode viser iMile i Tyskland, InPost-linjer i Storbritannien, Poste Italianes netværk i Italien og lokale amerikanske transit-/leveringsfaciliteter; tjek WanbExpress' sporing eller spørg sælgeren.

### Hvem kontakter jeg om en WanbExpress-pakke, der sidder fast eller er væk?

Kontakt sælgeren eller markedspladsen først, da butikken bookede forsendelsen hos WanbExpress; ved leveringsproblemer på sidste mil kontakter du den lokale transportør, når du har dens sporingsnummer.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, WNB-nummerform, sporingen, dens reCAPTCHA-tjek og linket der åbner én pakke, scanningsformuleringer og deres trin, iMiles videresendte scanninger på en pakke til Tyskland og dens linje for næste rute, den amerikanske sidste-mil-partners og andre partneres videresendte bevægelser, InPosts videresendte linjer på en pakke til Storbritannien og dens kontoindstillingsnote der intet flytter, scanningen der nævner Poste Italianes netværk, tider med UTC-forskydninger, hvad sporingen viser (leverende transportør, dens nummer, leveringsfotos, modtagers adresse), hvad Peek beholder og udelader samt de sporingstjenester den tyr til
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € told pr. vareslag op til 150 € siden 1. juli 2026, 2 € EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € pr. vareslag ligesom tolden på 3 €, uanset værdien
:::
