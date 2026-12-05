---
title: R+L Carriers sporing: PRO-numre, statusser og krav
description: Spor en fragtforsendelse med R+L Carriers via PRO-nummer: format og kontrolciffer, Shipment Delayed og Not Found, 800-543-5589 og fragtkrav.
slug: rl-carriers-sporing
published: 2026-12-04
updated: 2026-12-04
---

Spor en amerikansk fragtforsendelse fra R+L Carriers (R&L Carriers) med dens PRO-nummer: ni cifre, eller to bogstaver og syv cifre, der slutter på et kontrolciffer (undertiden skrevet med bindestreg eller et foranstillet `I`). Indsæt PRO-nummeret i feltet ovenfor, eller indtast op til 25 PRO-numre eller afhentnings-id'er på siden for shipment tracing på rlcarriers.com. Hvis dit gods er forsinket, mangler eller er beskadiget, skal du starte med butikken eller afsenderen, der bookede det, eller ringe til R+L Carriers på 800-543-5589.

## R+L Carriers sporingsnummer: PRO-nummeret

R+L's sporing slår gods op på dets PRO-nummer. Peek kender disse former for det. Med opfundne cifre:

| Nummer (opfundet) | Hvad det er |
| --- | --- |
| `48291057-3` | Ni cifre, det sidste et kontrolciffer, her skrevet efter en bindestreg. |
| `482910573` | Det samme PRO-nummer uden bindestregen. |
| `RL482910-5` | To bogstaver og syv cifre, det sidste et kontrolciffer. Det kan også skrives uden bindestreg. |
| `I482910573` | Et PRO-nummer, som R+L's sporing skriver det, med et `I` foran. `I` er ikke en del af nummeret: Peek tager PRO-nummeret med eller uden det. |

R+L's sporing tjekker det sidste ciffer, så et forkert tastet ciffer kan fanges (se nedenfor). Peek fjerner mellemrum og bindestreger, før det spørger R+L. Dets katalog kender også R+L Carriers som R&L Carriers, R and L Carriers og RL Carriers.

**Hvor du finder det.** I butikkens forsendelsesmail eller på din ordreside; for gods mellem virksomheder, spørg virksomheden der sendte det. Se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Andre transportører med samme form.** Ni cifre alene passer også til [TNT](carrier:tnt), TForce Freight og XPO, og et `I` efterfulgt af ni cifre passer til [Australia Post](carrier:australia-post). Hvis din e-mail nævner en af dem, så spor den der. Mere i [formater for sporingsnumre](guide:tracking-number-formats).

## Hvad R+L Carriers' sporingsstatusser betyder

R+L's sporing opsummerer forsendelsen over dens historik og opfører derefter hver linje med dato og klokkeslæt. Terminaler angives med by og stat. Linjerne har ingen kode: Peek læser deres ordlyd. I den rækkefølge en forsendelse møder dem, hvor prikkerne står for by og stat eller en terminal:

| R+L siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Picked Up in …` | R+L har hentet godset hos afsenderen, i afsenderens by. Peek viser hele ordlyden, men bruger ikke byen som linjens sted. | "Received by carrier" |
| `Arrived at origin terminal` | Det har nået R+L-terminalen på afsenderens side. | "In transit" |
| `Departed … in route to …` | Det har forladt én terminal på vej til den næste eller til destinationsterminalen. | "In transit" |
| `Arrived at …` | Det har nået en terminal undervejs, nævnt ved sin by. | "In transit" |
| `Arrived at destination terminal` | Det er på terminalen på din side, det sidste stop før levering. | "In transit" |
| `Shipment Delayed` | Noget har holdt det tilbage. R+L's opsummering kalder da forsendelsen forsinket og beholder en forventet leveringsdag. | "In transit" |
| `Delivered` | Leveret. | "Delivered" |

**Opsummeringen.** Over linjerne kalder R+L's sporing forsendelsen undervejs, forsinket eller leveret. Når den opsummering er længere fremme end linjerne, retter Peek sig efter opsummeringen: en forsendelse opsummeret som leveret viser "Delivered", selvom den nyeste linje ikke siger det. Når sporingen har en opsummering, men endnu ingen linjer, viser Peek statussen alene.

Peeks kode kender ingen R+L-ordlyd for ude til levering, misset levering, problem eller returnering. Andre linjer følger de regler, Peek bruger for enhver transportør. En linje, som ingen af dem læser, vises stadig som skrevet og tæller som nyt om, at godset bevæger sig ("In transit"); efter en levering ændrer den intet. Mere i [sporingsstatusser forklaret](guide:tracking-statuses).

## Sådan leverer R+L Carriers

Mens godset bevæger sig, giver R+L's sporing en forventet leveringsdag, og Peek viser den, indtil forsendelsen er leveret. R+L's sporing nævner ingen anden transportør til leveringen, og Peeks kode overdrager ikke forsendelsen til nogen.

Denne side giver ingen leveringstider, leveringsaftaler, forsøg eller regler for afhentning af gods på en terminal. Spørg butikken eller virksomheden, der bookede fragten, hvordan og hvornår den kommer til din dør: de har bookingen hos R+L.

## R+L Carriers-forsendelse ikke fundet, forsinket, beskadiget eller mistet

**Ikke fundet.** For et PRO-nummer den ikke kender, svarer R+L's sporing `No records found for Number:` efterfulgt af PRO-nummeret med et `I` foran. Peek viser da "Waiting for R+L Carriers" for et PRO-nummer under R+L Carriers og spørger igen senere. Tjek hvert ciffer mod butikkens e-mail. Hvis nummeret er rigtigt, så spørg afsenderen, om R+L har hentet godset.

**Et ciffer er forkert.** For et PRO-nummer, hvis kontrolciffer ikke stemmer, svarer R+L's sporing med PRO-nummeret efterfulgt af `Pro number failed check digit validation.` Peek viser da "Check the tracking number". Sammenlign nummeret, ciffer for ciffer, med butikkens e-mail eller fragtpapirerne.

**Forsinket eller opdaterer ikke.** Efter `Shipment Delayed` holder Peek forsendelsen på "In transit" med R+L's forventede dag. Efter fire dage uden en ny linje får en forsendelse med "Received by carrier" eller "In transit" et flag med dagen for den seneste linje ("No tracking update since Mon 12 Oct"). Spørg butikken eller afsenderen. Se [sporing, der ikke opdateres](guide:tracking-not-updating).

**Beskadiget, mangelfuld eller mistet.** Fortæl butikken eller afsenderen det først: de bookede fragten. For gods, som et fragtselskab transporterer mellem amerikanske delstater, fastsætter føderal lov disse regler:

- Transportøren er ansvarlig for det faktiske tab eller skaden på godset over for den, som kvitteringen eller fragtbrevet (bill of lading) giver ret til erstatning. Ansvaret kan være begrænset til en værdi, som afsenderen har oplyst eller skriftligt aftalt med transportøren.
- En transportør må ikke give mindre end 9 måneder til at indgive et krav, eller mindre end 2 år til at anlægge sag, regnet fra den dag den skriftligt afviser en hvilken som helst del af kravet. Fragtbrevet eller kontrakten fastsætter den faktiske frist.
- Et krav er en skriftlig anmodning, indgivet til transportøren inden for disse frister, som identificerer forsendelsen, holder transportøren ansvarlig og kræver et angivet eller bestemmeligt pengebeløb. En bemærkning om skade eller manko på leveringskvitteringen tæller ikke som et krav i sig selv.
- Når transportøren har brug for dem, vedlægges fragtbrevet, dokumentation for fragtomkostningerne og fakturaen. For et helt kolli eller en forsendelse, der aldrig kom frem, får transportøren, hvis den ikke kan bekræfte tabet på anden vis, en attesteret skriftlig erklæring fra modtageren (consignee) om, at godset ikke er ankommet fra nogen anden kilde.
- Transportøren bekræfter et krav skriftligt inden for 30 dage. Den betaler, afviser eller giver et fast skriftligt tilbud inden for 120 dage; kan den ikke det, skriver den om kravets status da og derefter hver 60. dag.

Hvis sporingen siger `Delivered`, og der ikke er kommet noget, se [leveret men ikke modtaget](guide:delivered-not-received). Mere i [beskadigede pakker](guide:damaged-parcel) og [mistede pakker](guide:lost-parcel).

## R+L Carriers kundeservice og kontakt

Som læst på R+L Carriers' website den 17. november 2026:

- **Telefon:** 800-543-5589, nummeret som R+L angiver øverst på sine sider.
- **R+L Cares:** en formular på R+L's website til et uafklaret problem, et spørgsmål eller feedback; R+L siger, at den går direkte til den øverste ledelse.
- **Krav:** R+L's website linker til Cargo Claims, dets vejledning i at indgive et fragtkrav.

R+L transporterer godset for den, der bookede det, så spørg dem først: butikken ved en onlineordre, den afsendende virksomhed ved fragt mellem virksomheder. De har bookingen og kan tage sagen op med R+L.

## Spor en R+L Carriers-forsendelse med Peek

Formen på et nicifret PRO-nummer fortæller ikke Peek, at det er R+L's: ni cifre passer også til andre transportører. Indsæt det alligevel: Peek følger mere end 5.500 transportører. For to bogstaver og syv cifre spørger Peek R+L med det samme og viser "R+L Carriers has this parcel.", når R+L kender PRO-nummeret. For ni cifre tastet med bindestreg før kontrolcifret opfører Peek R+L blandt de transportører, der passer, og spørger det sammen med TNT, TForce Freight og XPO. Peek fjerner bindestregen, når du tilføjer nummeret, og for ni cifre uden bindestreg spørger det TNT, TForce Freight og XPO, når nummeret består deres tjek, men ikke R+L: tryk på "Change" og søg efter R+L Carriers ved navn. På en forsendelse, du allerede har tilføjet, bruger du "Change carrier". Hvis en sporingstjeneste derefter viser, at godset bevæger sig, og nævner R+L Carriers, placerer Peek forsendelsen under R+L og spørger R+L's sporing ved senere tjek.

Med `I` foran passer nummeret til R+L Carriers og Australia Post: Peek spørger R+L, ikke Australia Post, og placerer forsendelsen under R+L, når R+L kender PRO-nummeret. Et link til R+L's side for shipment tracing med PRO-nummeret i (`pro=`) virker også: Peek angiver R+L med det samme ("Detected carrier").

Peek spørger R+L's sporing med PRO-nummeret alene: ingen konto eller postnummer. Det viser statussen, hver linje (med terminalens by og stat, når linjen nævner dem), den forventede leveringsdag og vægten i dine egne enheder (R+L opgiver pund). Det viser dig modtagerens navn og, mens forsendelsen er undervejs, modtagerens by på kortet (et delt link udelader begge). Det udelader kolliantal, referencer, afsenderen, resten af modtagerens adresse, fragtbrevsnummeret og dokumenter. R+L's sporing giver Peek intet leveringsbevis. "Open the R+L Carriers website", på forsendelsens side, åbner PRO-nummeret i R+L's sporing.

Når R+L's sporing ikke kan nås eller ikke kan læse forsendelsen, spørger Peek [sporingstjenester](guide:universal-tracker) og viser deres historik med deres egne ord.

R+L's linjer har en dato og et klokkeslæt, men ingen tidszone. Peek læser hver enkelt ud fra uret i terminalens by, ellers i terminalens stat (den primære, hvor en stat har mere end én), ellers ud fra linjen før eller efter, ellers i Eastern Time, og viser hvert tidspunkt i din enheds tidszone.

Peek tjekker op til hvert 10. minut, mens du har forsendelsen åben, eller på leveringsdagen med notifikationer slået til, mens R+L's egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen); ellers, og når en forsendelse ikke har haft en ny linje i to dage (12 timer, mens den stadig viser "Label created" eller "Received by carrier"), tjekker det hver time, og hver 6. time efter syv dage uden nyt ved "Label created". Når forsendelsens notifikationer er slået fra, og ingen har åbnet Peek eller forsendelsens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det kan give dig besked om "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte R+L, butikken eller afsenderen for dig, booke en levering eller indgive et krav.

## Spørgsmål om R+L Carriers-sporing

### Hvad er et R+L Carriers PRO-nummer, og hvor finder jeg det?

Et PRO-nummer er R+L Carriers' fragtsporingsnummer: ni cifre, eller to bogstaver og syv cifre, hvor det sidste ciffer er et kontrolciffer (undertiden vist efter en bindestreg eller med et foranstillet `I` i R+L's sporing). Du får det fra butikkens forsendelsesmail eller den virksomhed, der bookede fragten.

### Hvorfor siger R+L Carriers "No records found for Number" eller at kontrolcifret fejlede?

`Pro number failed check digit validation.` betyder, at mindst ét ciffer blev tastet forkert: sammenlign hvert ciffer med forsendelsesmailen. `No records found for Number:` betyder, at R+L's sporing endnu ikke har nogen registrering — tjek, at e-mailen nævner R+L Carriers, og spørg afsenderen, om R+L har hentet godset.

### Hvad betyder "Shipment Delayed" i R+L Carriers-sporing?

Noget har holdt godset tilbage undervejs, og linjen giver ingen grund. R+L's opsummering markerer forsendelsen som forsinket, mens den beholder en forventet leveringsdag, og Peek holder den på "In transit" — spørg butikken eller afsenderen om en opdatering.

### Hvad er telefonnummeret til R+L Carriers kundeservice?

Ring 800-543-5589 (angivet øverst på R+L Carriers' website), eller indsend formularen R+L Cares på rlcarriers.com ved uafklarede problemer. Ved en onlineordre skal du kontakte butikken eller afsenderen først, da de har fragtbookingen.

### Hvor lang tid har jeg til at indgive et fragtkrav til R+L Carriers?

For mellemstatslig fragt i USA tillader føderal lov (49 U.S.C. 14706 og 49 CFR Part 370) ikke en transportør at give mindre end 9 måneder til at indgive et skriftligt krav, eller mindre end 2 år til at anlægge sag, efter den skriftligt afviser en hvilken som helst del af det, og fragtbrevet eller kontrakten fastsætter den faktiske frist; transportører skal bekræfte et krav inden for 30 dage og afklare eller opdatere det inden for 120 dage. Start med den, der bookede fragten, og tjek R+L's side Cargo Claims.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – navne, PRO-former og `I` foran, sporingslinks, sporingens ordlyd og trin, opsummeringen, svar ved ikke fundet og kontrolciffer, forventet leveringsdag, vægt, tidszoner, hvad Peek udelader
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – transportører, der deler formerne, ingen overdragelse, sporingstjenester som reserve
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO-nummer eller afhentnings-id, op til 25 numre, andre referencer med MyRLC (læst 17. november 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – formularen til problemer, spørgsmål og feedback, sendt til R+L's øverste ledelse; 800-543-5589 øverst på siden; linket Cargo Claims til vejledning i at indgive et fragtkrav (læst 17. november 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – ansvar over for den berettigede ifølge fragtbrevet, begrænset værdi, 9 måneder til krav og 2 år til retssag
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – hvad et krav indeholder, bemærkninger på leveringskvitteringer, dokumentation, 30, 120 og 60 dage
:::
