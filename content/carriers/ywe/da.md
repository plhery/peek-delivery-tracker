---
title: YWE (YanwenExpress) sporing: numre, scanninger og kontakt
description: Spor en YWE (YanwenExpress)-pakke i USA: hvordan et YWE-nummer ser ud, hvad hver scanning fra hub til dør betyder, og hvem du skal spørge.
slug: ywe-sporing
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, drevet af Yanwen Express LLC) er et last-mile-leveringsfirma i USA: det bringer pakker fra sine hubber til din dør for webshops, forhandlere og markedspladser. Dets numre er YWE og 14 cifre: indsæt dit i feltet ovenfor eller i YWE's egen sporing på [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## YWE sporingsnummer: hvordan det ser ud

YWE's numre er YWE og 14 cifre, 17 tegn i alt. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `YWE48291057364911` | YWE og 14 cifre: et YWE-nummer. |
| `YWE4829105736491` | Kun 13 cifre: ikke YWE's opbygning. Tjek for et manglende ciffer; hvis ingen transportør svarer for det, siger dets side på peektracker.com "This starts like a YWE tracking number but is one character short, so it may be mistyped." |
| `YWLAX482910573649` | YW, tre bogstaver og 12 cifre: et [Yanwen](carrier:yanwen)-nummer, ikke et YWE-nummer. |

Mellemrum og små bogstaver er ligegyldige, når du indsætter nummeret i Peek.

**Hvor du finder det.** I butikkens forsendelsesmail eller på din ordreside. Hvis du ikke kan finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Et sporingslink.** Et link til YWE's sporing, der slutter med `?label=` og et nummer, åbner den pakke. Du kan indsætte hele linket i Peek. YWE's sporing tager op til 30 numre ad gangen.

## Forklaring af YWE sporingsstatusser

YWE's sporing viser hver scanning med dato og tidspunkt, tidsforskydning fra GMT samt by og stat, med den nyeste først. Scanningerne er på engelsk. I den rækkefølge en pakke får dem:

| YWE siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipping Order Created.` | Afsenderen har bestilt leveringen hos YWE. YWE har ikke pakken endnu. | "Label created" |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE har afhentet containeren, som din pakke fløj i. Selve pakken er ikke scannet endnu. | "In transit" |
| `Container received` | Hubben har taget containeren ind. | "In transit" |
| `Parcel received by in LAX01.` | Pakkens egen første scanning på YWE's hub. `Parcel received by NJC01.`, uden "in", er den samme scanning på en anden hub. | "In transit" |
| `Parcel departed from Facility.` | Den har forladt hubben. | "In transit" |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | På en hub undervejs, før stationen der leverer til dit område. | "In transit" |
| `Parcel received by local  Facility.` | På leveringsstationen, depotet der leverer til dit område. | "In transit" |
| `Parcel is out for delivery.` | På leveringsrunden. | "Out for delivery" |
| `Parcel has been delivered.(Front door)` | Leveret. Parentesen siger, hvor pakken blev efterladt. | "Delivered" |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Leveringen mislykkedes af årsagen i kantede parenteser. Pakken går tilbage til YWE's lager, ikke til afsenderen. | "Delivery attempted" |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Det samme, formuleret som failed: tilbage til YWE's lager, hvorfra pakken kan komme ud til levering igen. | "Delivery attempted" |
| `Return to sender` | Pakken sendes tilbage. Den har ikke nået afsenderen endnu. | "Needs attention" |
| `Returned to sender, shipment has been received in sender warehouse.` | Tilbage hos afsenderen. | "Returned to sender" |

**Koder, årsager og steder.** `LAX01` og `NJC01` er hubkoder: scanninger på andre hubber har deres egen kode i stedet. På samme måde er `[Restricted Address]` én årsag til mislykket levering og `(Front door)` ét sted, en pakke bliver efterladt: andre scanninger giver andre årsager og steder.

**Alert betyder ikke altid et problem.** YWE's sporing sorterer pakker i Awaiting, Transit, Delivered, Alert og Returned ud fra seneste scanning. Den placerer `Parcel received by local  Facility.`, leveringsstationens modtagelse, under Alert, selv om det er et normalt trin. Peek viser det som "In transit".

**Andre formuleringer.** En scanning, der ikke står i tabellen, vises i Peek som YWE skrev den, og Peek aflæser fasen ud fra ordene, hvor det kan lade sig gøre.

**Tidspunkter.** Hver scanning kommer med sin hubs forskydning fra GMT. Peek læser tiderne på den måde og viser dem alle i din enheds tidszone; på peektracker.com og i iPhone- og Android-apps slutter historikken med "Times are in your time zone:" og dens navn.

## Hvem leverer YWE-pakker

**USA.** YWE klarer selv den sidste mil gennem det, websitet kalder "Delivery Service Partner networks nationwide": lokale leveringsteams, der slutter sig til dets netværk overalt i USA for at levere eller afhente pakker for det. I Peeks kode løber en YWE-historik fra YWE's hub, eller fra afhentningen hos afsenderen, til din dør og nævner ingen anden transportør.

YWE siger, at det startede i Los Angeles i 2024 og planlægger at dække det meste af USA ved udgangen af 2026.

**Leveringsforsøg og afhentning.** YWE offentliggør ingen regler om, hvor mange gange det forsøger, om afhentningskort eller om udleveringssteder. Efter et mislykket forsøg siger dets scanning, at pakken går tilbage til YWE's lager. For at spørge om en ny levering mailer du YWE (nedenfor) med sporingsnummeret, din fulde adresse og eventuelle leveringsinstruktioner. Se [mislykket levering](guide:missed-delivery).

**Storbritannien, Irland, Canada og Australien.** YWE nævner ingen tjeneste uden for USA. Hvis du fik et YWE-nummer til en pakke til et andet land, så spørg sælgeren, hvilken transportør der leverer den der.

**YWE og Yanwen.** [Yanwen](carrier:yanwen) er en separat transportør i Peek, med egne numre og sporing, og YWE's website siger ikke, om de to er forbundet. Når Yanwens sporing nævner YanwenExpress som distributør for en pakke og oplyser et YWE-nummer for den, viser Peek "Delivery with YWE" og spørger også YWE's sporing. Mens YWE kun har anmeldelsen af pakken uden nogen egen scanning, viser den i stedet "Announced to YWE, not received yet". Så snart YWE viser en scanning mindst lige så ny som Yanwens seneste, følger Peek pakken på YWE's sporing og beholder Yanwens scanninger.

## YWE-pakke kommer ikke frem eller sporing sidder fast

**`NOT_FOUND`.** YWE's sporing viser dette for et nummer, den ikke har scanninger for, og oplister mulige årsager: pakken er ikke modtaget eller scannet endnu, nummeret er forkert, eller den blev sendt for så længe siden, at sporingen er væk. Peek viser "Waiting for YWE" og bliver ved med at tjekke. Tjek nummeret mod sælgerens besked: YWE og 14 cifre. Kommer der intet efter et par dage, så spørg sælgeren, om pakken blev sendt.

**Sidder fast på `Shipping Order Created.`** YWE har leveringsoplysningerne, ikke pakken. YWE scanner første gang en pakke, når YWE henter den hos afsenderen eller modtager den på sin amerikanske hub, så spørg sælgeren, hvor pakken er nu, og hvornår den blev sendt. Hvis den blev sendt fra Kina, se [sporing af en pakke fra Kina](guide:tracking-from-china).

**Sidder fast på `Container picked up by YWE,LAX01 Awaiting Item.`** YWE har containeren, men har endnu ikke scannet din pakke ud af den.

**`Parcel delivery abnormal` eller `Parcel delivery failed`.** Leveringen mislykkedes af årsagen i kantede parenteser, og pakken er på vej tilbage til YWE's lager. Mail til YWE med nummeret, din fulde adresse og eventuelle leveringsinstruktioner, og giv sælgeren besked.

**`Return to sender`.** Pakken er på vej tilbage. Når `Returned to sender, shipment has been received in sender warehouse.` vises, har afsenderen den. Bed sælgeren om refusion eller en ny pakke. Se [returneret til afsender](guide:returned-to-sender).

**Leveret, men intet kom.** Parentesen i leveringsscanningen, som `(Front door)`, siger, hvor den blev efterladt. På en leveret pakke har YWE's sporing et "view receipt"-link: indtast din ZIP-kode som "Recipient's postal code" for at se leveringsbillederne, når der findes nogen. Mail derefter YWE og giv sælgeren besked. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet.** YWE's konti er kun for virksomheder, så virksomheden, der bestilte leveringen, er YWE's kunde, ikke dig. Bed sælgeren eller markedspladsen om refusion eller en ny pakke. YWE's website angiver ingen reklamationsproces for modtagere. Se [bortkomne pakker](guide:lost-parcel), og mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

## YWE kontaktnummer og kundeservice

Som læst den 10. november 2026 angiver YWE's engelske website:

- **E-mail**: en adresse i sidefoden på hver side. Et klik på den viser, hvad der skal sendes: dit spørgsmål, sporingsnummeret, og i e-mailens tekst din fulde adresse, eventuelle leveringsinstruktioner, dit telefonnummer og din e-mailadresse samt hvad du beder om.
- **Telefon**: ingen. Siden Customer support siger "Calling us for further enquiries", men viser intet nummer og ingen åbningstider.
- **FAQ**: på siden Customer support, skrevet til leveringspartnere snarere end til folk, der venter på en pakke.

For din ordre spørger du sælgeren. For selve leveringen mailer du YWE.

## Spor en YWE-pakke med Peek

[Peek](/) genkender et YWE-nummer på dets form, YWE og 14 cifre, som ingen anden transportør i dets katalog bruger, og spørger YWE's sporing med det. Et link til YWE's sporing virker også. Ingen konto, postnummer eller telefonnummer er nødvendigt.

Peek viser statussen, hver scanning med by, stat og land samt tidspunktet for leveringen. Gentagne scanninger fjernes. Når en leveringsscanning angiver, hvem der tog imod pakken, bliver navnet stående i den for dig; et delt link viser leveringen uden navnet.

YWE's sporing kan også vise en forventet leveringsdato mens pakken er undervejs, et kort med chaufførens position og leveringsbillederne. Peek udelader dem samt gadelinjerne for en scannings sted. Den viser ingen forventet leveringsdato.

YWE's sporing nævner ingen anden transportør, så på en pakke tilføjet med sit YWE-nummer viser Peek ingen "Delivery with"-linje og bliver hos YWE's sporing helt frem til leveringen. Hvis YWE's sporing ikke kan nås, spørger Peek sporingstjenester i mellemtiden.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 6:00 lokal tid den dag pakken går ud til levering, mens YWE's egen sporing svarer (gennem sporingstjenester alene hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give besked om hver scanning, kun vigtige trin (levering, afhentning, told, mislykkede forsøg og returneringer) eller "Delivery only". Den kan ikke kontakte YWE eller sælgeren for dig.

## Spørgsmål om YWE-sporing

### Hvad er YWE (YanwenExpress)?

Et last-mile-leveringsfirma i USA, drevet af Yanwen Express LLC. Det leverer pakker for webshops, forhandlere og markedspladser gennem et netværk af lokale leveringsteams og siger, at det startede i Los Angeles i 2024.

### Er YWE det samme som Yanwen?

Peek behandler dem som to transportører: Yanwen har sine egne numre og sin egen sporing, og YWE's website siger ikke, om de to er forbundet. Når Yanwens sporing nævner YanwenExpress som distributør for en pakke og oplyser et YWE-nummer for den, følger Peek også det nummer på YWE's sporing.

### Hvor kan jeg spore en YWE-pakke?

I feltet ovenfor eller på YWE's sporing på yanwenexpress.com, der tager op til 30 numre ad gangen. Brug hele nummeret: YWE og 14 cifre.

### Hvad betyder "Container picked up by YWE"?

YWE har afhentet containeren, som din pakke fløj i. Koden efter kommaet, som LAX01, angiver hubben. Pakkens egen scanning, `Parcel received by in LAX01.`, kommer senere. Peek viser "In transit" for begge.

### Hvem kontakter jeg om en bortkommet YWE-pakke?

Sælgeren først: den bestilte leveringen hos YWE. YWE tager spørgsmål på e-mail, på adressen i sidefoden på dets website, med sporingsnummeret. Det viser intet telefonnummer.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – last-mile-levering i USA gennem Delivery Service Partner-netværk, 30 numre ad gangen, e-mail i sidefoden og hvad der skal sendes
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles i 2024, det meste af USA ved udgangen af 2026
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – scanninger med deres GMT-forskydning, by og stat, kategorierne Awaiting, Transit, Delivered, Alert og Returned, NOT_FOUND og mulige årsager, leveringsvinduet, chaufførens kort, "view receipt" med modtagerens postnummer, 30 numre
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – intet telefonnummer eller åbningstider vist, FAQ til leveringspartnere
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – leveringsteams i hele USA, der slutter sig til dets netværk
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, konti kun til virksomheder
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, YWE-nummerform, sporingen og dens link, scanningsformuleringer og deres faser, hubkoder, årsager og steder, placeringen under Alert, GMT-forskydninger, steder og navne Peek beholder eller fjerner, hvad Peek udelader, ingen anden transportør i YWE's historik, overdragelsen fra Yanwen når den nævner YanwenExpress
:::
