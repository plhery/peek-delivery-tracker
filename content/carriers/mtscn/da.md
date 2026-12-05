---
title: Meiteshun sporing: AMTS-numre, skanninger og kontakt
description: Spor en pakke fra Meiteshun Logistics (MTSCN / 美特顺) fra Shenzhen: AMTS…FS-numre, forudskrevne skanninger, lokal levering og kontakt.
slug: meiteshun-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) er en grænseoverskridende speditør i Shenzhen, Kina, hvis fragtbrevsnumre består af `AMTS`, ni cifre og `FS`. Indsæt dit `AMTS…FS`-nummer i feltet ovenfor for at spore din ordre og filtrere forudskrevne trin fra: Meiteshuns sporing skriver hele pakkens tidslinje — inklusive `Delivered` — allerede ved oprettelsen af ordren, så en `Delivered`-linje på dens side beviser ikke i sig selv, at din pakke er kommet frem.

## Meiteshun-sporingsnummer: hvordan det ser ud

Meiteshuns fragtbrevsnumre er AMTS, ni cifre og FS. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `AMTS000000017FS` | AMTS, ni cifre og FS: et fragtbrevsnummer fra Meiteshun. |
| `AMTS00000001FS` | Kun otte cifre: ikke Meiteshuns format. Tjek, om der mangler et ciffer. |
| `RR482910576CN` | To bogstaver, ni cifre og CN: et nummer fra [China Post](carrier:china-post), ikke fra Meiteshun. |

Små bogstaver og mellemrum spiller ingen rolle, når du indsætter det i Peek.

**Hvor du finder det.** Sælgeren booker pakken hos Meiteshun og giver dig nummeret. Kan du ikke finde det, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**En butiksreference.** Meiteshuns sporing finder også en ordre via sælgerens egen reference, indtastet nøjagtigt som oplyst inklusive bindestreger, og viser derefter AMTS-nummeret.

**Et link med tal i stedet for et navn.** Meiteshuns sporing kører på en ren serveradresse over almindelig HTTP, ikke på et webdomæne. Et link dertil har den numeriske adresse dér, hvor et sidenavn normalt står, og indeholder `trackIndex.htm`, `documentCode=` og dit nummer eller din reference: du kan indsætte det i Peek, præcis som det er.

## Meiteshuns sporingsstatusser forklaret

Hver Meiteshun-ordre følger det samme manuskript, og de fleste trin er skrevet på forhånd (se nedenfor). Formuleringerne i den rækkefølge manuskriptet løber, sammen med hvad Peek viser, mens hver enkelt er den nyeste:

| Meiteshun siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Det første trin: Meiteshuns afhentning i Shenzhen. | "Received by carrier" |
| `item inbound in sorting center` | På et sorteringscenter, med stedet `ShenZhen`. | "In transit" |
| `item outbound in sorting center` | Forlader det sorteringscenter. | "In transit" |
| `Arriving at the terminal` | Ved en lufthavnsterminal, med stedet `Hong Kong`. | "In transit" |
| `Leaving the terminal, the airline will take off` | Flyet letter fra Hongkong. | "In transit" |
| `Arriving at the destination country` | Landet i dit land, vist med landets tobogstavskode (`US` for USA). | "In transit" |
| `Customs clearanceisin progress` | Importtold i dit land. De manglende mellemrum er Meiteshuns egne. | "At customs" |
| `Customs clearance completed` | Gennem tolden og videre på vej. | "In transit" |
| `Arriving at the mail processing center` | På et behandlingscenter i dit land. | "In transit" |
| `Arrive at the sorting and distribution center` | På et sorteringscenter nær dig, med din by eller region. | "In transit" |
| `package is on the way` | Trinnet før leveringen. Det betyder ikke, at pakken er ude til levering. | "In transit" |
| `Delivered` | Manuskriptets sidste trin (se nedenfor). | "Delivered", medmindre Peek holder trinnet tilbage (se nedenfor) |

For en ordre uden trin endnu skriver platformen alene `货物电子信息已经收到`: "varernes elektroniske oplysninger er modtaget". Sælgeren har oprettet ordren, men ingen har skannet pakken; Peek viser linjen på kinesisk under "Label created".

Stedet for et trin står før et komma i begyndelsen, og trin i dit land tilføjer din by eller region og postnummer efter teksten. Hvert tidspunkt er i Beijing-tid, også for trin i dit land: et trin kl. 21:00 på Meiteshuns sporing er eftermiddag i London og morgen i New York.

**Trin skrevet på forhånd.** Meiteshun kører sin sporing på sin egen sporingsside hos Hualei (华磊), en speditørplatform som også andre kinesiske speditører som [Pengyou](carrier:pengyou) bruger. Hos Meiteshun skrives alle en ordres trin, når ordren oprettes, hvert med det tidspunkt det er planlagt til, fra afhentning til `Delivered`. Det er en prognose, ikke skanninger af din pakke: de viser, hvor pakken var planlagt til at være på en given dato. Sporingstjenester, der kopierer Meiteshuns opslag, viser de samme trin.

## Hvem leverer Meiteshun-pakker

Meiteshuns trin i dit land nævner ikke det firma, der leverer lokalt. Tjenestenavnet i dets poster er MTS全球小包, MTS global small parcel. På Meiteshuns sporingsside kan et nummer under 渠道转单号 (overførselsnummer), eller under 跟踪号码 (sporingsnummer) når det ikke er dit AMTS-nummer, tilhøre det leverende firma: tilføj det til Peek som en selvstændig pakke.

Peek fandt ingen leveringstider fra Meiteshun og ingen regler for leveringsforsøg, afhentningssteder eller hvor længe en pakke opbevares. Spørg sælgeren, hvilket firma der leverer din ordre, og bed om dets nummer: det firmas sporing og regler er dem, der gælder. Hvis du bliver bedt om at betale importafgifter, som i EU nu omfatter et håndteringsgebyr på €2 pr. produkttype uanset pakkens værdi (gældende siden 1. november 2026), så se [pakker tilbageholdt i tolden](guide:customs).

## Meiteshun-pakke når ikke frem eller sporing står stille

**"Delivered", men intet kom.** Trinnet kan være manuskriptets prognose, ikke en skanning. Fortæl sælgeren, at pakken ikke er nået frem, og bed om det leverende firmas nummer. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Hvert trin til tiden, men ingen pakke.** Trinnene blev skrevet, da ordren blev oprettet, så de viser planen og ikke, hvor pakken er. Gå ud fra den leveringsvurdering, butikken gav, og spørg sælgeren, når den er overskredet.

**Sidder fast i Shenzhen i Peek.** Hvis Peek kun viser de første trin i Shenzhen, mens et sporingslink fra sælgeren viser flere, er de trin, der mangler i Peeks skanninger, skrevet på forhånd eller dateret efter Peeks tjek (se nedenfor). Et forudskrevet trin tæller aldrig som en skanning: det ændrer ingen status eller forventet dato og sender ingen besked. Indtil pakken er leveret eller returneret, indleder Peek sporingshistorikken med "Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." og viser de tilbageholdte trin nedtonet under "Show them", hvert med "Predicted for" og dagen, mens den ligger forude, og "Written in advance for", når den er passeret. Er et af dem en levering, hvis tid er kommet, og siger ingen skanning, at pakken er leveret eller returneret, tilføjer Peek under status: "Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Kig på Meiteshuns sporingsside efter firmaet, der leverer i dit land, og dets sporingsnummer; findes der intet, spørg sælgeren. Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**Intet fundet.** For et nummer den ikke kender, viser Meiteshuns sporing nummeret som reference med alle andre felter tomme. Peek opfatter det svar som ikke fundet: det viser "Waiting for Meiteshun Logistics" og to dage senere "Check the tracking number". Tjek nummeret med sælgeren.

**Bortkommet, beskadiget eller returneret.** Sælgeren bookede pakken hos Meiteshun, så bed sælgeren eller markedspladsen om tilbagebetaling eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## Meiteshun kontaktnummer og kundeservice

Ved alt om din ordre skal du spørge sælgeren først: det var sælgeren, der bookede pakken hos Meiteshun. Svarer sælgeren ikke, kontakt markedspladsen. Hjælper ingen af dem, angiver 17TRACKs side om Meiteshun e-mailadressen szmeiteshun@163.com, hjemmesiden mtswl.com.cn og et kontor i Longgang-distriktet i Shenzhen, men intet telefonnummer (som læst den 10. november 2026): skriv med dit AMTS-nummer og sælgerens navn.

## Spor en Meiteshun-pakke med Peek

[Peek](/) genkender et Meiteshun-nummer på formen: AMTS, ni cifre og FS, som ingen anden transportør i dets katalog bruger. Et link til Meiteshuns sporing med `documentCode=` og nummeret eller sælgerens reference kan også indsættes. For en reference på 22 tegn, der starter med `N20` (dato, tid og syv cifre), spørger Peek Meiteshun direkte og vælger det, når Meiteshun kender den. Peek kan ikke kende andre sælgerreferencer på formen: indsæt den alligevel, da Peek følger over 5.500 transportører, tryk derefter på "Change" og vælg Meiteshun Logistics (søgning på 美特顺 eller MTSCN finder den også), eller brug "Change carrier" på en pakke, du allerede har tilføjet. Peek viser derefter også ordrens AMTS-nummer. Peek fjerner dog bindestreger, både indtastede og i et link, så slå en reference med bindestreger op på Meiteshuns egen sporing.

Peek læser Meiteshuns egen sporing og viser status, hver skanning med sted og destinationslandet. Skanninger vises, som Meiteshun skriver dem: `Customs clearanceisin progress` tæller som told, og `package is on the way` som under transport, ikke ude til levering. Peek beholder din by fra trinnene i dit land og udelader postnummeret. Skanningstidspunkter aflæses i Beijing-tid og vises i din enheds tidszone. Peek udelader navne, adresse, vægt, gebyrer, underskrift og leveringsbevis, som Meiteshuns post kan indeholde, og viser ingen forventet leveringsdato: Meiteshun giver ingen.

Peek holder ethvert trin tilbage, der er skrevet mere end tolv timer før det tidspunkt det bærer, samt ethvert trin dateret efter kontroltidspunktet i Beijing-tid. Det følger de trin, det beholder, ikke postens opsummerende status. Når hele ordrens manuskript blev skrevet ved oprettelsen, beholder Peek kun de trin, der er dateret før det øjeblik eller op til seks timer efter, så det `Delivered`, der blev skrevet dér, holdes tilbage. Når Peek er nødt til at læse siden `trackIndex.htm`, fordi sporingens opslag ikke viser nogen trin for nummeret, holder det hvert `Delivered` dér tilbage: den side viser ikke, hvornår et trin blev skrevet. En ordre, hvor alle trin holdes tilbage, har endnu ingen sporingshistorik i Peek og viser "Waiting for Meiteshun Logistics" uden anmodning om at tjekke nummeret: Peek regner forudskrevne trin som tegn på, at Meiteshun har ordren, ligesom en forsendelse Meiteshun opfører uden skanning endnu, og fortsætter med at spørge Meiteshuns sporing. Uanset om Peek holder nogle eller alle trin tilbage, lægger det også sporingstjenesters kopier af de trin til side.

Peek følger pakken på Meiteshuns sporing. Meiteshuns poster nævner aldrig transportøren, der leverer i udlandet, så Peek foretager ingen overdragelse: tilføj det leverende firmas nummer fra sælgeren som en selvstændig pakke.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut på den dag en pakke går ud til levering (fra kl. 6 lokal tid eller, når transportøren giver et tidsvindue, fra en halv time før det åbner), så længe Meiteshuns egen sporing svarer — selvom intet kendt Meiteshun-trin giver den status. Ellers tjekker det hver time. Gennem sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Efter to dage uden nyt (eller 12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker det hver time, hvilket en ordre, hvis hele manuskript blev skrevet ved oprettelsen, hurtigt når, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det kan give dig besked ved hver skanning, kun vigtige trin eller "Delivery only", og kan ikke kontakte Meiteshun eller sælgeren for dig.

## Spørgsmål om Meiteshun-sporing

### Hvad er Meiteshun Logistics (MTSCN / 美特顺)?

Det er 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), en speditør i Shenzhen, Kina. Dets fragtbrevsnumre består af `AMTS`, ni cifre og `FS`, og dets poster viser tjenestenavnet MTS全球小包.

### Kommer et AMTS…FS-sporingsnummer fra China Post?

Nej. `AMTS`, ni cifre og `FS` er Meiteshuns format (otte cifre betyder et manglende ciffer). China Posts internationale numre består af to bogstaver, ni cifre og `CN`.

### Hvorfor siger Meiteshun "Delivered", når min pakke ikke er nået frem?

Meiteshuns Hualei-sporing skriver en hel planlagt tidslinje — levering inklusive — når ordren oprettes. Peek holder de forudsigelser tilbage, så de ikke udløser falske beskeder; fortæl sælgeren, at pakken ikke er kommet frem, og bed om den lokale transportørs nummer.

### Hvem leverer Meiteshun-pakker (MTSCN) i mit land?

Meiteshuns trin nævner aldrig det lokale leveringsfirma. Tjek Meiteshuns sporingsside under 渠道转单号 (overførselsnummer) eller 跟踪号码 efter et andet sporingsnummer, eller spørg sælgeren, hvilket firma der leverer lokalt, og tilføj det nummer i Peek.

### Hvordan kontakter jeg Meiteshun Logistics om en bortkommet pakke?

Begynd hos sælgeren (eller markedspladsen), da sælgeren bookede forsendelsen. Svarer ingen af dem, angiver 17TRACK szmeiteshun@163.com og hjemmesiden mtswl.com.cn (kontor i Shenzhen Longgang, intet telefonnummer); oplys dit `AMTS`-nummer og sælgerens navn.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-mailadresse, hjemmeside og kontor i Shenzhen oplyst for Meiteshun, intet telefonnummer
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 EU-håndteringsgebyr fra 1. november 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 pr. produkttype solgt på afstand uanset værdi, talt pr. angivelseslinje (én pr. produkttype) ligesom tolden på €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – firmanavn, Hualei-platform, AMTS-nummerform, sporingen og dens links, søgning på reference, manuskriptet og dets formuleringer, steder og Beijing-tid, forudskrevne trin, svaret ved ukendt nummer, platformens kinesiske linje, tjenestenavn, intet leveringsfirma i trinnene, sporingssidens kolonner for overførsels- og sporingsnummer, hvad Peek viser, holder tilbage og udelader
:::
