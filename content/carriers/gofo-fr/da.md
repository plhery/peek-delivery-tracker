---
title: GOFO France sporing: GFFR-numre, statusser og hjælp
description: Spor en GOFO-pakke i Frankrig: hvordan GFFR- og CIFR-numre ser ud, hvad GOFO's franske statusser betyder, og hvem du spørger ved forsinkelse eller tab.
slug: gofo-france-spor-pakke
published: 2026-10-11
updated: 2026-11-20
---

GOFO France er den franske afdeling af GOFO, en pakketransportør med netværk i flere lande, og den leverer pakker inden for Frankrig. Peeks transportørliste kender den også som CIRRO Parcel France. Dens sporingsnumre begynder med `GFFR` eller `CIFR`: spor et på GOFO's franske sporingsside, på gofo.com, eller indsæt det i feltet ovenfor. Intet nummer endnu? Se [hvordan man finder et sporingsnummer](guide:find-tracking-number).

## GOFO-sporingsnummer: sådan ser det ud

Det er de former, Peek registrerer under GOFO France, med store eller små bogstaver:

| Form | Opdigtet eksempel |
| --- | --- |
| GFFR og 13 cifre | `GFFR1234567890123` |
| GFFR og 14 cifre | `GFFR48291736058418` |
| CIFR og 13 cifre | `CIFR1234567890123` |
| CIFR og 14 cifre | `CIFR12345678901234` |

En butiks egen reference kan stå i stedet for nummeret: `PK` og 20 cifre, nogle gange skrevet med bindestreger som `PK-1234567890123456789-0` (opdigtet). GOFO Frances sporing svarer også på disse referencer, og GOFO opbevarer dem ved siden af sit eget `GFFR`- eller `CIFR`-fragtbrev.

GOFO's øvrige netværk følger samme mønster med deres egen landekode efter `GF` eller `CI`. `GFIT`- eller `CIIT`-numre tilhører [GOFO Italy](carrier:gofo-it), `GFNL` eller `CINL` GOFO Netherlands og `GFES` eller `CIES` GOFO Spain. `GFUS` med 14 cifre, `GF` med kun 13 eller `CR` med 12 tilhører [GOFO Express](carrier:gofo) i USA, et separat netværk, og `GFCA` med 14 cifre tilhører [GOFO Canada](carrier:gofo-ca). Ingen af disse er et GOFO France-nummer. Mere om at kende formater fra hinanden: [formater for sporingsnumre](guide:tracking-number-formats).

## GOFO-sporingsstatusser: hvad de franske ord betyder

Peek læser GOFO's franske sporing, så scanningerne vises med GOFO's franske formuleringer uanset dit sprog. De mest almindelige i den rækkefølge, en pakke møder dem:

| GOFO skriver | Hvad det betyder for dig |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Butikken gør pakken klar; GOFO har den ikke endnu. |
| `Expédition en transit vers GOFO` | På vej til GOFO, som endnu ikke har modtaget den. |
| `Arrivé au site de prise en charge` | På GOFO's modtagelsessted: GOFO's første egen scanning af den. |
| `Votre colis a été pris en charge au centre de tri` | Scannet ind på et GOFO-sorteringscenter. |
| `Colis en cours d'acheminement` | På vej mellem GOFO's faciliteter. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | Hos GOFO's regionale afdeling for dit område, som leverer den. |
| `Le chauffeur est en route pour la livraison` | Ude med chaufføren. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Ikke leveret: der var ingen hjemme. |
| `Livré` | Leveret. |

De to første linjer snyder mange: indtil `Arrivé au site de prise en charge` eller sorteringscentrets scanning dukker op, har GOFO ikke pakken, og Peek viser den som "Label created". En levering vises blot som `Livré` på alle sprog: GOFO's egen leveringslinje kan sige mere, herunder oplysninger om modtageren, som Peek udelader.

GOFO's sporing inddeler også pakker i brede kategorier. `Alerte` er et problem, som GOFO har markeret, hvilket Peek viser som "Needs attention"; i sig selv betyder det ikke, at levering blev forsøgt. `Retourné` er en pakke på vej tilbage til afsenderen, vist som "Returned to sender".

## GOFO-pakke forsinket, misset, bortkommet eller beskadiget

**Hvor lang tid tager det?** GOFO siger, at en pakke normalt leveres tre til fem arbejdsdage efter ankomst til Frankrig og en til to arbejdsdage efter, at sporingen viser "En cours de livraison" (GOFO's eget udtryk, ikke en Peek-status); GOFO kan ikke oplyse et præcist leveringstidspunkt. En pakke fra lande uden for EU skal fortoldes først: før den er registreret på et GOFO-lager, rykker sporingen sig måske ikke. Om told, moms og ekspeditionsgebyret på 2 € pr. varetype, der har været gældende siden 1. november 2026, se [pakker tilbageholdt i tolden](guide:customs).

**Rykker sig ikke.** Peek bliver ved med at spørge GOFO. Hvis der går fire dage uden en ny scanning, før pakken er ude til levering, siger Peeks pakkeside det og linker til GOFO Frances hjælpeside ("Get help from GOFO France"). Står der kun `Votre colis est en cours de préparation par l'expéditeur` eller `Expédition en transit vers GOFO`, skriver siden i stedet fra dagen efter "The sender hasn’t handed it to GOFO France yet." GOFO beder dig kontakte dem, hvis intet ændrer sig i mere end fem arbejdsdage i Frankrig eller EU. Se også [hvorfor sporingen holder op med at opdatere](guide:tracking-not-updating).

**Misset levering.** Efter `Échec de la livraison, motif : Le destinataire n'est pas chez lui` viser Peek "Delivery attempted"; et mislykket forsøg med en anden årsag efter `motif :` vises som "Needs attention". GOFO gør op til tre leveringsforsøg; mislykkes de, opbevares pakken på lageret i 14 dage: kontakt dem inden for den frist for at aftale ny levering, ellers sendes pakken tilbage til afsenderen. GOFO tilbyder intet afhentningssted, ingen ændring af leveringsdato og ingen returnering på anmodning: vil du sende en uønsket pakke tilbage, skal du gå gennem butikken. Når du ikke er hjemme, kan chaufføren også lægge pakken i din postkasse eller hos en nabo: giv GOFO besked på forhånd, hvis du ikke ønsker det. For at ændre adressen skal du bruge formularen sendt fra cs@fr.gofo.com, før pakken overdrages til chaufføren; har du ikke fået den, eller er linket udløbet, så kontakt GOFO hurtigt. Se [misset levering](guide:missed-delivery) for, hvad du bør tjekke.

**Forsinket.** Efter EU's forbrugerregler skal en butik levere inden for 30 dage, medmindre I har aftalt andet. Gør den ikke det, giver du den en rimelig ekstra frist; udløber den også, kan du annullere ordren og få pengene tilbage.

**Markeret `Livré`, men ikke fundet.** Kig først på leveringsbeviset på GOFO's sporingsside: der står, hvor pakken blev lagt, nogle gange med et foto (Peek viser det ikke). Tjek din postkasse, spørg naboer eller ejendommens vicevært, og meld det derefter hurtigt til GOFO; fotos af ydersiden og indgangen til dit hus eller din bygning kan fremskynde undersøgelsen, men er ikke et krav. Butikken er ansvarlig for at levere din ordre: det er op til butikken at kontakte transportøren og bevise, at pakken blev leveret, og hvis den ikke kan, at sende varen igen eller refundere dig. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Beskadiget.** Butikken er ansvarlig for enhver skade fra afsendelse, indtil du modtager pakken, også selv om den opstod under transporten. Tjek pakken foran chaufføren, når du har mulighed for det. Mere i [beskadigede pakker](guide:damaged-parcel).

## GOFO France kundeservice

GOFO Frances hjælpeside ligger på den franske hjemmeside gofo.com, og Peek linker til den som "Get help from GOFO France", når pakken er hos GOFO, og der går fire dage uden en ny scanning, før den er ude til levering. Den 10. november 2026 oplyste den følgende til modtagere:

- **Telefon:** +33 9 70 70 90 65, mandag til fredag kl. 9.00–18.00, undtagen helligdage;
- **E-mail:** cs@fr.gofo.com.

Kontakt GOFO om selve leveringen: leveringsbevis, et nyt forsøg, adressen. Ved en forsinket, bortkommet eller beskadiget ordre begynder du med butikken, der sendte den, da butikken står inde for leveringen. Hav dit `GFFR`- eller `CIFR`-nummer og dit ordrenummer klar.

## Spor en GOFO France-pakke med Peek

[Peek](/) genkender `GFFR`- og `CIFR`-numre af sig selv. Du kan også indsætte et link fra GOFO's franske sporingsside (på gofo.com eller gofoexpress.fr, med `id=` og nummeret). En `PK`-reference fungerer også: Peek spørger GOFO France om den og viser transportørens navn, så snart GOFO kender nummeret.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, læser Peek GOFO's franske sporing op til hvert 10. minut, og op til hvert 2. minut fra kl. 6.00 lokal tid på den dag, GOFO scanner pakken som ude til levering, så længe GOFO's egen sporing svarer (kun gennem sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den viser status, historikken med det sted GOFO oplyser ved hver scanning, leveringstiden samt disse steder på et kort, og kan give besked ved hver scanning, kun ved vigtige trin eller kun på leveringsdagen. Hvor GOFO kun angiver en depotkode eller landet, viser scanningen intet sted. GOFO angiver hver scannings lokale tid, og Peek omregner den til din tidszone; på peektracker.com og i iPhone- og Android-appsene navngiver den sidste linje under historikken den ("Times are in your time zone: …"). Indtil GOFO viser en første scanning, viser Peek "Waiting for GOFO France" og bliver ved med at spørge i stedet for straks at kalde nummeret ukendt. Hvis GOFO stadig ikke kender nummeret to dage senere, og intet andet har svaret på det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. Hvis GOFO viser forsendelsen, men ikke har scannet den endnu, kender GOFO nummeret: Peek bliver ved med at tjekke og viser "Waiting for GOFO France" uden opfordring til at kontrollere nummeret. Peek viser GOFO's forventede leveringsdato, indtil pakken er ude til levering, leveret, returneret eller ved et afhentningssted; den viser ingen vægt og udelader leveringsfotos og GOFO's beskeder. Den kan ikke kontakte GOFO eller butikken på dine vegne.

## Spørgsmål om GOFO-sporing

### Hvad betyder "Expédition en transit vers GOFO"?

Pakken er på vej til GOFO, som endnu ikke har modtaget den. GOFO's egen første scanning kommer som den næste: `Arrivé au site de prise en charge` eller `Votre colis a été pris en charge au centre de tri`. Indtil da viser Peek pakken som "Label created".

### Er GOFO troværdigt?

Ja. GOFO FRANCE er et fransk SAS registreret i INSEE's Sirene-register under Siren 978 559 839, aktivt siden maj 2023, med hovedkontor i Marly-la-Ville (Val-d'Oise).

### Er GOFO det samme som CIRRO Parcel?

I Frankrig, når det gælder sporing, ja: Peeks transportørliste giver GOFO France det andet navn CIRRO Parcel France. En sporing, der kun siger "Cirro", kan mene GOFO's franske, italienske eller hollandske netværk eller Cirros egen grænseoverskridende linje, som overdrager pakker til nationale postvæsener under deres numre.

### Hvad kan jeg gøre, hvis min GOFO-pakke er forsvundet?

Kontakt butikken. Efter EU's regler er den ansvarlig for leveringen, indtil pakken når frem til dig, så hvis den ikke kan bevise levering, skal den sende varen igen eller refundere dig. Mere i [bortkomne pakker](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-mail, åbningstider; FAQ (på fransk): leveringstider, "En cours de livraison", intet præcist tidspunkt, fortoldning, sporingen rykker sig ikke, forsøg, lager, postkasse eller nabo, intet afhentningssted, ændring af dato eller retur, adresseformular og udløbet link, leveringsbevis, fotos til undersøgelsen
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – ekspeditionsgebyr på 2 € siden 1. november 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, aktivt siden 26. maj 2023, hovedkontor i Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – levering inden for 30 dage, ekstra frist, skade indtil modtagelse
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – butikken beviser levering, kontrol af pakken ved levering
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerformer, PK-referencer, links, franske scanningsformuleringer og kategorier, CIRRO Parcel France, hvad Peek viser og udelader
:::
