---
title: J&T Express Australia sporing: JTAU-numre og statusser
description: Spor en J&T Express Australia-pakke: hvordan et JTAU-nummer ser ud, hvad hver linje betyder, og hvad du gør ved forsinkelse eller tab.
slug: jt-express-australia-sporing
published: 2026-12-04
updated: 2026-12-04
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) er den australske gren af J&T Express, pakkekoncernen bag J&T i Sydøstasien og Kina. Det leverer pakker i Australien for e-handelsplatforme, mærker og forhandlere, herunder ordrer fra udlandet, så snart de er kommet gennem tolden. Hvis en butik sendte din ordre med J&T, begynder sporingsnummeret med `JTAU`: indsæt det i feltet ovenfor eller slå det op på [J&T's egen sporing](https://www.jtexpress.au/tracking). Butikken, der sendte din ordre, har nummeret i sin forsendelsesmail eller på din ordreside.

## J&T Express Australia-sporingsnummer: hvordan det ser ud

J&T kalder det sporingsnummer eller fragtbrevsnummer (waybill number). Et australsk J&T-fragtbrev er `JTAU` efterfulgt af 12 cifre, 16 tegn i alt, og Peek kender ingen anden form for det. Med opfundne cifre:

| Nummer (opfundet) | Hvad det er |
| --- | --- |
| `JTAU482910573649` | `JTAU` og 12 cifre: en J&T Express Australia-pakke. Peek angiver J&T Express Australia med det samme. |
| `JTAU48291057364` | Ét ciffer for kort. Ikke J&T Express Australias form, og Peek genkender ingen transportør: tjek for et manglende ciffer. Hvis ingen transportør svarer for det, siger peektracker.com "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` og 12 cifre: [J&T Express UK](carrier:j-and-t-uk), ikke det australske netværk. |
| `JTDE482910573649` | `JTDE` og 12 cifre: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` og 12 cifre: [J&T Express Middle East](carrier:j-and-t-middle-east), i Saudi-Arabien, De Forenede Arabiske Emirater og Kuwait. |
| `JT4829105736491` | `JT` og 13 cifre: J&T's netværk i Sydøstasien og i Kina ([J&T Express China](carrier:j-and-t-cn)). |

J&T's netværk i andre lande har deres egne sporingssider og egne numre: kun `JTAU` tilhører det australske netværk. Mellemrum, bindestreger og små bogstaver er ligegyldige i Peek: `jtau 4829 1057 3649` læses på samme måde som den første linje. Peeks katalog kender også transportøren som J&T Express (AU), J&T Express AU, J&T Australia og JT Express Australia.

**Hvor du finder det.** I butikkens forsendelsesmail, på ordresiden i butikken eller på markedspladsen, eller i enhver besked om leveringen. J&T får dit navn, din adresse og dine kontaktoplysninger fra afsenderen eller markedspladsen, hvor du bestilte, så hvis du ikke kan finde nummeret, spørg butikken eller se [hvordan du finder et sporingsnummer](guide:find-tracking-number).

**Søgning.** J&T's sporing siger `No tracking records yet` for et nummer, det ikke kender. Hvis Peek bliver ved med at vise "Waiting for J&T Express Australia", så tjek alle 16 tegn mod butikkens e-mail, og spørg derefter butikken.

## J&T Express Australia-sporingsstatusser forklaret

J&T's sporing giver hver scanning som et tidspunkt og én sætning, uden depot eller by. Peek beder om sætningerne på engelsk. Det er dem, Peeks kode har set på rigtige J&T Express Australia-pakker, i den rækkefølge en pakke møder dem:

| J&T's status | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | En pakke fra udlandet er toldbehandlet, og J&T har afhentet den hos toldmægleren. J&T's første scanning af en importeret pakke. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T har pakken og gør den klar til transport. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Den er nået til et J&T-center, klar til næste etape. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Den har forladt et J&T-center til næste stop. | "In transit" |
| `Your parcel is out for delivery.` | Den er på vej til dig til levering. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kureren fandt bygningen lukket, og J&T prøver igen. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Leveringen mislykkedes, fordi adressen ser forkert ud, og J&T beder om en rettet adresse. | "Delivery attempted" |
| `Your parcel has been delivered.` | Leveret. | "Delivered" |

`The parcel has been picked up from customs clearance.` lyder som en toldtilbageholdelse, men betyder det modsatte: tolden er overstået, og J&T har pakken. Mere om pakker fra udlandet i [told](guide:customs).

En sætning, der ikke står i denne tabel, følger de regler, Peek bruger for enhver transportør; en som Peek ikke genkender, vises som J&T skrev den og tæller som "In transit", medmindre pakken allerede er ude til levering eller forbi det punkt: så forbliver statussen, som den var.

På J&T's sporing slutter nogle sætninger med J&T's kundeservicenummer eller en opfordring til at ringe dertil. Peek udelader det. Det fjerner også alt i kantede parenteser, telefonnumre samt navne på kurerer, chauffører og afsendere. Den, der tilføjede pakken, ser, hvem der skrev under, modtog eller hentede den; et delt link viser leveringen som "Delivered", uden navnet. Fordi scanningerne ikke nævner noget sted, kan hverken J&T's sporing eller Peek fortælle dig, hvilken delstat eller hvilket depot pakken befinder sig i.

## J&T Express Australia levering og leveringsbevis

J&T rekrutterer leveringspartnere i hele Australien, virksomheder der udfører sidste-mil-levering og afhentning. På de rigtige pakker bag Peeks kode tager J&T's kurer pakken med ud til levering og leverer den derefter eller melder, hvorfor leveringen mislykkedes. Peeks kode viser ingen overdragelse til en anden transportør: J&T's sporing følger pakken til din dør.

**Pakker fra oversøiske linjer.** Linjer, der fragter pakker fra udlandet, kan overdrage dem til J&T i Australien. [Yanwen](carrier:yanwen), en kinesisk logistikvirksomhed, overdrager sine pakker i partier i ankomsthavnen, og Yanwens egen sporing bærer derefter J&T's sætninger, nogle med J&T's kundeservicenummer bagefter. Hvis din ordre kom med et Yanwen-nummer, så bliv ved med at følge det nummer: Peek viser J&T's scanninger i sin historik, uden det nummer, og viser J&T's afhentning som "In transit", da Yanwen havde pakken længe før.

**Ude til levering.** `Your parcel is out for delivery.` betyder, at din pakke er med på en leveringsrute. J&T's sporing giver intet leveringsvindue eller forventet dag, så Peek kan heller ikke vise noget.

**Bygning lukket.** `The building was closed when we arrived. We'll try again.` betyder, at J&T bringer pakken en anden gang. Hvor Peeks kode så den på en rigtig pakke, kom den lige efter pakken gik ud til levering, og pakken forlod derefter transitcentret igen. Hvis bygningen ofte er lukket i dagtimerne, så spørg butikken, om du kan bruge en anden leveringsadresse.

**Adresseproblem.** Efter `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` skal du tjekke adressen på din ordre. Mangler der noget, som et lejlighedsnummer eller postnummer, så sig det til butikken med det samme: den bookede leveringen med den adresse, du opgav. Se [hvordan du ændrer en leveringsadresse](guide:change-delivery-address) og [missede leveringer](guide:missed-delivery).

**Forsøg, sikre steder og afhentningssteder.** J&T siger ikke på sit website, hvor mange gange det prøver, om det efterlader pakker på et sikkert sted, eller hvor længe det opbevarer en pakke, det ikke kunne levere. Blandt de J&T Express Australia-linjer, Peeks kode kender, sender ingen en pakke til et afhentningssted eller en pakkeboks. Spørg butikken eller kig i dine leveringsbeskeder.

**Leveringsbevis.** J&T's privatlivsmeddelelse beskriver, hvad der sker ved din dør:

- Chaufføren registrerer hver levering eller hvert leveringsforsøg i J&T's app. Registreringen kan indeholde fotos af pakken, hvor den blev efterladt, dato og klokkeslæt, placeringen af chaufførens enhed, en underskrift hvor der er brug for én, samt leveringsnoter.
- J&T beder sine chauffører fotografere pakken, hvor de efterlader den, og så vidt muligt holde personer, nummerplader og indersiden af boliger uden for billedet.
- Du får leveringsbeviset som et link på sms eller anden elektronisk besked. Enhver med linket kan åbne det, og det nævner ikke chaufføren.
- Hvis du ikke ønsker, at der tages foto, siger J&T, at du skal give leveringsinstruktioner via dets privatlivskontakt, dataprotection@jtexpress.au.

## J&T-pakke bevæger sig ikke, mangler eller leveret men ikke modtaget

Butikken valgte J&T, så ved en onlineordre er butikken din første kontakt.

**Ingen nye scanninger.** En pakke, der viser "Received by carrier" eller "In transit" uden en ny linje i fire dage, får et flag i Peek med dagen for den seneste linje ("No tracking update since Mon 12 Oct") og et link "Get help from J&T Express Australia". Bevæger intet sig efter det, så spørg butikken eller J&T's kundeservice (nedenfor) med dit sporingsnummer. Mere om [sporing, der ikke opdateres](guide:tracking-not-updating).

**Ingen sporing endnu.** Et nummer, J&T's sporing ikke kender endnu, vises som "Waiting for J&T Express Australia". Butikker opretter ofte nummeret, før de afleverer pakken. Hvis J&T stadig ikke kender nummeret to dage senere, og intet andet har svaret for det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. Tjek nummeret med butikken og spørg, om pakken virkelig er sendt.

**Leveret men ikke der.** Åbn leveringsbevislinket i J&T's sms og tjek stedet, som fotoet viser, derefter omkring din dør, hos husstanden og hos naboer. Stadig væk? Fortæl butikken og J&T det med dit sporingsnummer: J&T's privatlivsmeddelelse siger, at det bruger disse oplysninger til at undersøge manglende, beskadigede og fejlleverede pakker. Bed butikken om en refundering eller en ny pakke. Se også [leveret men ikke modtaget](guide:delivered-not-received).

**Mistet eller beskadiget.** J&T's website angiver ingen reklamationsproces for modtagere. Butikken eller markedspladsen får også leveringsbeviset, så bed dem om refundering eller erstatning med dit sporingsnummer. Se [mistede pakker](guide:lost-parcel) og [beskadigede pakker](guide:damaged-parcel).

## J&T Express Australia kundeservice og kontakt

Som angivet på [J&T's kontaktside](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, åbningstid 08:00 til 20:00. Siden nævner ingen ugedage.
- **E-mail:** service@jtexpress.au.

Sidens andre adresser er til virksomheder (business@jtexpress.au) og kommende leveringspartnere (partner@jtexpress.au). J&T's privatlivsmeddelelse siger, at dets callcenter og kundeserviceleverandører ligger i Malaysia og Filippinerne.

Ved en onlineordre skal du også give butikken besked: den bookede leveringen hos J&T. Ved en markedspladsordre, brug hjælpen på ordresiden. På en pakke, der er holdt op med at bevæge sig, åbner Peeks link "Get help from J&T Express Australia" J&T's kontaktside.

J&T kan sende dig en sms med et leveringsbevislink efter en levering, så en sms om en J&T-pakke er ikke nødvendigvis falsk. Hvis en beder dig betale eller opgive dine oplysninger, så tjek den mod [fup-sms'er om levering](guide:delivery-scam-texts), før du trykker på noget.

## Sporing af J&T Express Australia-pakker med Peek

[Peek](/) angiver J&T Express Australia med det samme ud fra et `JTAU`-nummer ("Detected carrier"), tastet med eller uden mellemrum, store eller små bogstaver, og spørger J&T's egen sporing med nummeret alene: intet postnummer eller konto. Et www.jtexpress.au/tracking-link med `?q=` og nummeret virker også; med en anden slags nummer i læser Peek det nummer, som om du havde indsat det alene. Hvis det, du har, ikke er et `JTAU`-nummer, så indsæt det alligevel: Peek følger mere end 5.500 transportører. Et `JT`-nummer med 13 cifre passer til J&T's netværk i Sydøstasien og i Kina: Peek spørger J&T Express China og sporingstjenester ("Checking tracking services…"). At vælge J&T Express Australia med "Change" for en anden form hjælper ikke: Peek siger, at det "doesn’t issue numbers like this one".

Peek viser statussen, hver scanning på sit nøjagtige tidspunkt og leveringstidspunktet. J&T angiver hver scanning som et nøjagtigt øjeblik, så Peek viser det i din enheds tidszone; på peektracker.com og i iPhone- og Android-appene slutter historikken med "Times are in your time zone:" og dens navn. Scanninger kommer på J&T's engelsk. J&T giver intet sted, forventet leveringsdag eller vægt, så Peek viser intet kort. Peek viser heller ikke J&T's leveringsbevis: åbn linket i J&T's sms for fotoet. J&T's sporing kan også vise kontoroplysninger; Peek udelader dem. Ved en meget lang historik beholder det de 100 nyeste scanninger. "Open the J&T Express Australia website", på pakkens side, åbner dit nummer i J&T's sporing.

Indtil J&T scanner pakken, bliver Peek ved med at spørge og viser "Waiting for J&T Express Australia" (eller, hvis J&T stadig ikke kender nummeret to dage senere, en opfordring til at tjekke det). Når J&T's sporing ikke kan nås eller ikke kender nummeret, spørger Peek sporingstjenester og viser deres historik med deres egne ord.

Mens pakken er åben, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 10. minut, og hvert 2. fra kl. 6.00 lokal tid den dag, J&T scanner den som ude til levering, mens J&T svarer (gennem sporingstjenester alene: hver time, hver 3. time efter en stille dag, op til hvert 15. minut den dag); ellers hver time. Efter to stille dage (12 timer ved "Received by carrier"), hver time, og hver 6. time efter syv dage ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Notifikationer: "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte J&T eller butikken, ændre adressen eller genbestille levering.

## Spørgsmål om J&T Express Australia-sporing

### Er J&T Express Australia lovlig?

Ja. Australian Business Register opfører J&T EXPRESS AUSTRALIA PTY LTD som et australsk privat selskab med et ABN (18 698 743 609) aktivt siden 4. juni 2026 og hovedforretningssted i New South Wales; dets privatlivsmeddelelse angiver registreret kontor i Villawood NSW. Det er en del af J&T Express, en pakkekoncern børsnoteret i Hongkong (01519.HK), som startede i Indonesien i 2015. Dets sporingsnumre begynder med `JTAU`, og hver sætning i statustabellen ovenfor blev læst på rigtige J&T Express Australia-pakker.

### Hvad betyder "picked up from customs clearance" på J&T-sporing?

Tolden er færdig. Pakken kom fra udlandet, blev toldbehandlet, og J&T hentede den hos toldmægleren for at levere den. Det er J&T's første scanning af en importeret pakke, og Peek viser den som "Received by carrier", ikke som en toldtilbageholdelse.

### Hvorfor bliver mit J&T-sporingsnummer ikke fundet?

Tjek, at det begynder med `JTAU` og har 12 cifre bagefter: numre fra J&T's andre netværk, som `JTUK` i Storbritannien, er ikke australske. Hvis nummeret er rigtigt, har J&T måske ikke pakken endnu: dets sporing siger `No tracking records yet`, og Peek viser "Waiting for J&T Express Australia". Hvis J&T stadig ikke kender nummeret to dage senere, og intet andet har svaret for det, beder Peek dig tjekke det, vælge en anden transportør eller slette pakken. Hvis J&T stadig ikke har nogen registrering efter flere dage, så spørg butikken.

### Hvordan kontakter jeg J&T Express Australia?

Ring 13 18 18 (åbningstid 08:00 til 20:00) eller send e-mail til service@jtexpress.au, som angivet på kontaktsiden. Ved en onlineordre skal du også give butikken besked: den bookede leveringen.

### Tager J&T Express Australia et foto ved levering?

Ja. Dets privatlivsmeddelelse siger, at chauffører fotograferer pakken og hvor de efterlod den, og at du får leveringsbeviset som et link på sms eller anden elektronisk besked.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – sporing, sporings- eller fragtbrevsnummer, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, åbningstid, e-mails service, business og partner; e-handelsplatforme, mærker og forhandlere
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – leveringspartnere i hele Australien til sidste-mil-levering og afhentning
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express-koncernen, 01519.HK, grundlagt i Indonesien i 2015, Sydøstasien og Kina
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – virksomhedsnavn og registreret kontor; modtageroplysninger fra afsendere og markedspladser; leveringsbevis, fotos og sms-link; instruktioner mod foto og privatlivskontakt; undersøgelser; leveringsbevis til afsendere; supportleverandører i Malaysia og Filippinerne
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – navne, JTAU-formen, sporingslinks, sporingens sætninger læst på rigtige pakker og deres trin, toldafhentning, mislykkede leveringer, engelske sætninger, nøjagtige scanningstider, intet sted, forventet dag, vægt eller leveringsbevis, kundeservicelinjer, tekst i kantede parenteser, navne efter en rolle og telefonnumre udeladt, hvem der underskrev beholdt, kontoroplysninger, 100 nyeste scanninger, hjælpeside
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – andre J&T-netværks former, ingen overdragelse til en anden transportør, sporingstjenester som reserve, Yanwens partioverdragelse til J&T og de J&T-scanninger dens sporing videresender
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktivt ABN siden 4. juni 2026, australsk privat selskab, hovedforretningssted i NSW
:::
