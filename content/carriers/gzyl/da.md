---
title: GZYL sporing: YL…YQ-numre, skanninger og hvem du spørger
description: Spor en GZYL-pakke (广州云链, Guangzhou Yunlian): YL…YQ-numre, skanningers betydning, hvorfor Delivered kan være planlagt, Swiss Post og kontakt.
slug: gzyl-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

GZYL (广州云链, Guangzhou Yunlian, 广州云链货运代理有限公司) er en speditør i Guangzhou, hvis fragtbreve følger formatet `YL`, ti cifre og `YQ`. Indsæt dit `YL…YQ`-nummer i feltet ovenfor for at spore det på engelsk og filtrere forudskrevne forudsigelser fra: GZYL's sporing (som der linkes til fra yunlianhouyun.com) kan skrive hele pakkens forløb på forhånd, så en `Delivered`-linje der ikke altid er en ægte leveringsskanning.

## GZYL sporingsnummer: sådan ser det ud

GZYL's fragtbreve består af YL, ti cifre og YQ, i alt 14 tegn. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `YL0000000000YQ` | YL, ti cifre og YQ: formatet for GZYL's fragtbreve. Peek tjekker det hos GZYL's sporing. |
| `YL7380000000YQ` | YL738, syv cifre og YQ: ud fra dette format angiver Peek straks GZYL. |
| `YL000000000YQ` | Kun ni cifre: ikke GZYL's format. Tjek om der mangler et ciffer. |
| `GZXH0000000000YQ` | GZXH, ti cifre og YQ: Xinghe Freight (星和货运), en anden speditør. Dens sporing kører på GZYL's sporing med GZYL's formuleringer. |
| `JXCAA0000000000YQ` | Ender også på YQ, som mange kinesiske speditørers numre gør, men starter med JXC: et [Juxi Express](carrier:juxi-express)-nummer. |

Mellemrum og små bogstaver betyder ikke noget, når du indsætter nummeret i Peek.

**Hvor du finder det.** Sælgeren bestiller pakken hos GZYL og giver nummeret videre. Hvis du ikke kan finde det, se [sådan finder du dit sporingsnummer](guide:find-tracking-number).

## GZYL sporingsstatusser forklaret

GZYL skriver sine egne trin på engelsk, inklusive stavefejl. I den rækkefølge en pakke får dem:

| GZYL siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Order information received` | Sælgeren har sendt ordrens oplysninger til GZYL. GZYL har endnu ikke pakken. | "Label created" |
| `Arrive at the cross border receiving point` | GZYL har pakken: den første skanning i dets hænder. | "Received by carrier" |
| `Goods leave the operation center` | Pakken har forladt GZYL's driftscenter. | "In transit" |
| `Arrive at the international airport` | I lufthavnen, hvor den venter på sit fly. | "In transit" |
| `Departing from the airport` | Flyet er lettet. | "In transit" |
| `Item arrives at destination airport` | Landet i dit land. | "In transit" |
| `local carrier Agent Import customs clearance` | En agent i dit land toldbehandler pakken ved indførsel. | "At customs" |
| `The import customs keep it for inspection` | Dit lands toldvæsen kontrollerer pakken. | "At customs" |
| `Customs clearance completed` | Gennem tolden og på vej igen. | "In transit" |
| `Internationaliy Package received at processing center` | Et behandlingscenter i dit land har overtaget den toldbehandlede pakke. Det er ikke en ny afhentning. | "In transit" |
| `Leave the email processing center` | Pakken har forladt det behandlingscenter. | "In transit" |
| `Arrival sorting, distribution center` | På et distributionscenter i dit land, med byen efter teksten. | "In transit" |
| `Leaving the sorting center` | Forlader et sorteringscenter, med byen. | "In transit" |
| `Package is on the way` | Videre på vej i dit land, med en by. Det betyder ikke, at pakken er ude til levering. | "In transit" |
| `Delivered` | Leveringen, med byen. Det kan være en plan og ikke en skanning: se nedenfor. | "Delivered", med en note, medmindre Peek holder den tilbage (nedenfor) |

**Via USA.** En pakke kan også vise `Los Angeles Processing Center has received it`, med en by i parentes efter: et behandlingscenter i USA har modtaget den på vej mod destinationen. Peek viser "In transit".

**En linje på kinesisk.** For en ordre uden skanninger endnu skriver platformen bag GZYL's sporing selv `货物电子信息已经收到`: "varens elektroniske oplysninger er modtaget". Sælgeren har oprettet ordren, men ingen har skannet pakken. Peek viser linjen på kinesisk under "Label created".

**Via China Post.** En pakke kan også vise `广州处理中心已收寄`, med byen i parentes efter: China Posts indlevering på sit behandlingscenter i Guangzhou, som GZYL videreformidler på kinesisk. På Xinghe Freights numre er `香港处理中心已收寄` den samme indlevering på behandlingscentret i Hongkong. Peek viser begge linjer på kinesisk under "Received by carrier".

**Tidspunkter.** Hvert tidspunkt på GZYL's sporing står i Beijing-tid, inklusive trin i dit land, uden angivet tidszone. Om vinteren svarer 20:00 der til kl. 12 i London og kl. 7 i New York.

**Trin skrevet på forhånd.** GZYL kan skrive hele en pakkes tidslinje på forhånd, fra afhentning til sidste trin i dit land, længe før de viste tidspunkter, og sporingen viser hvert trin, når tidspunktet kommer. Et trin skrevet sådan er en plan, ikke en skanning af din pakke. [Meiteshun](carrier:mtscn), som bruger den samme sporingsplatform, gør det samme. GZYL's plan slutter så med et `Delivered`, som platformen tilføjer i en aftenkørsel på den viste dag: dateret dagen efter planens sidste trin, i kontortid i Beijing, uanset hvilket land du bor i. Sporingstjenester, der kopierer GZYL's data, kan også vise de trin, så et `Delivered` på GZYL's sporing eller hos en sporingstjeneste beviser ikke, at din pakke er kommet frem.

## Hvem leverer GZYL-pakker

Peek ved ikke, hvem der leverer GZYL-pakker i USA, Storbritannien, Irland, Canada eller Australien: GZYL's trin i dit land nævner intet firma. Det eneste leveringsfirma, Peek kan overdrage en GZYL-pakke til, er [Swiss Post](carrier:swiss-post) i Schweiz og Liechtenstein.

Peek fandt ingen leveringstider fra GZYL og ingen regler for leveringsforsøg, udleveringssteder eller opbevaringstid: det afgøres af leveringsfirmaet. På GZYL's sporingsside kan du se i kolonnen 渠道转单号 (overførselsnummer) og i 跟踪号码 (sporingsnummer), når der står noget andet end dit YL…YQ-nummer: et af dem kan være det lokale leveringsfirmas nummer, som du kan tilføje i Peek som en selvstændig pakke. Hvis der ikke står noget, spørg sælgeren, hvilket firma der leverer din ordre, og bed om dets sporingsnummer.

## GZYL-pakke kommer ikke frem eller sporingen står stille

**Kun `Order information received` eller `货物电子信息已经收到`.** Sælgeren har oprettet ordren, men GZYL har ikke skannet pakken. Hvis der ikke følger noget efter nogle dage, spørg sælgeren, om den faktisk er sendt.

**Sidder fast i tolden.** Hvis du bliver bedt om at betale importafgifter, se [pakker tilbageholdt i tolden](guide:customs). I Irland kommer der siden 1. november 2026 et EU-håndteringsgebyr på €2 pr. varetype (to ens varer tæller som én), uanset pakkens værdi, oven i tolden; hvis butikken ikke opkrævede begge dele ved betalingen, kan leveringsfirmaet opkræve dem af dig før levering. Hvis pakken bliver liggende der i dagevis, giv sælgeren besked.

**GZYL's sporing eller en sporingstjeneste viser mere end Peek.** Peek holder trin tilbage, der er skrevet før det tidspunkt de viser, det `Delivered` der afslutter GZYL's plan, samt trin dateret efter sidste tjek (nedenfor), så de ekstra trin kan være GZYL's plan og ikke skanninger. Et trin, GZYL har skrevet på forhånd, tæller aldrig som en skanning: det ændrer ingen status eller forventet dato og sender ingen notifikation. Når Peek har holdt forudskrevne trin fra GZYL tilbage, begynder sporingshistorikken med én linje, indtil pakken er leveret eller returneret: "GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." "Show them" efter den viser de trin gråtonede, nyeste øverst, hver med den dag GZYL angav ("Predicted for Mon 12 Oct", mens dagen ligger forude, og "Written in advance for Mon 12 Oct", når den er passeret). Er et af dem en levering, hvis tid er kommet, og siger ingen skanning, at pakken er leveret eller returneret, tilføjer Peek under status: "GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL." Ret dig efter butikkens leveringsestimat, og spørg sælgeren, når det er overskredet. Mere i [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**`Delivered`, men der kom intet.** Trinnet kan være en del af GZYL's plan og ikke en skanning. Medmindre Swiss Post leverer pakken, skriver Peek det under "Delivered": "GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL." Fortæl sælgeren, at pakken ikke er nået frem, og spørg hvilket firma der leverer den, og om dets nummer. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Intet fundet.** For et nummer den ikke kender, viser GZYL's sporing ét resultat med dit nummer under 参考号 (reference) og alle andre felter tomme. Peek tolker det svar som ikke fundet: det viser "Waiting for GZYL", og to dage senere "Check the tracking number". Sammenlign nummeret med sælgerens besked.

**Bortkommet eller returneret.** Sælgeren bestilte pakken hos GZYL, så bed sælgeren eller markedspladsen om refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## GZYL kontaktnummer og kundeservice

Som læst 10. november 2026 viser kontaktsiden (联系我们) på GZYL's website på kinesisk en 24-timers hotline (全国24小时服务热线), en WeChat-konto og en eftersalgs-QQ-konto (售后QQ), men intet for modtagere: disse kanaler betjener GZYL's kunder, sælgerne. Sælgeren bestilte pakken og er den, du skal spørge om din ordre, og markedspladsen hvis sælgeren ikke svarer.

## Spor en GZYL-pakke med Peek

[Peek](/) angiver straks GZYL for et nummer, der begynder med YL738 efterfulgt af syv cifre og YQ ("Detected carrier"). Andre numre med YL, ti cifre og YQ er kun et svagt match. Indsæt dit alligevel: Peek følger over 5.500 fragtfirmaer. Mens du tilføjer det, spørger Peek GZYL's sporing ("Checking tracking services…") og viser "GZYL has this parcel.", når sporingen returnerer et resultat for nummeret — også det tomme resultat den giver for et ukendt nummer. Tryk ellers på "Change" og vælg GZYL under "Fits this number" (at skrive 广州云链 finder det også), eller brug "Change carrier" på en pakke, du allerede har tilføjet. En sælgers reference fungerer også, men kun når du selv vælger GZYL: tryk "Change" (eller "Change carrier") og søg efter GZYL. Peek viser derefter ordrens eget nummer med teksten "GZYL tracks this as". Peek fjerner dog bindestreger, så en reference med bindestreger bliver ikke fundet: spørg sælgeren om YL…YQ-nummeret.

Peek læser GZYL's egen sporing og viser status, hvert trin med sted og destinationslandet, når GZYL's data angiver det. Tidspunkter læses i Beijing-tid og vises i din enheds tidszone; på peektracker.com og i iPhone- og Android-apps slutter historikken med "Times are in your time zone:" og dens navn. Peek udelader navne, adresse, postnumre, vægt, gebyrer, underskrift og leveringsbevis, som GZYL's data kan indeholde, og viser ingen forventet leveringsdato: GZYL opgiver ingen.

Peek holder ethvert trin tilbage, der er skrevet mere end tolv timer før det viste tidspunkt, ethvert trin skrevet i samme sekund som et trin skrevet mere end en halv time før sit tidspunkt bortset fra ordrens registrering, samt ethvert trin dateret efter tjekketidspunktet i Beijing-tid. På en ordre med forudskrevne trin holder det også `Delivered` tilbage, selv hvis det er skrevet på selve dagen. Når sporingens datagrænseflade ingen trin har for et nummer, læser Peek i stedet GZYL's sporingsside; den side viser ikke, hvornår et trin blev skrevet, så der holder Peek ethvert `Delivered` tilbage. Det retter sig efter de trin, det beholder, ikke efter datasættets sammenfattende status. En ordre, hvor alle trin er holdt tilbage, har endnu ingen sporingshistorik i Peek. Peek viser så "Waiting for GZYL" uden at bede dig tjekke nummeret: det regner forudskrevne trin som tegn på, at GZYL har ordren, ligesom en forsendelse GZYL opfører uden skanning endnu, og bliver ved med at spørge GZYL's sporing. Peek tilsidesætter også sporingstjenesters kopier af de trin, det holder tilbage som GZYL's plan, inklusive `Delivered`, selv når det beholder andre trin fra ordren. Når GZYL's sporing ikke kan nås, spørger Peek dog sporingstjenester i stedet, og deres kopier kan indeholde trin, GZYL skrev på forhånd.

Bortset fra overdragelse til Swiss Post bliver Peek hos GZYL: hvis sælgeren giver dig det leverende firmas nummer, tilføj det som en pakke for sig. Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut og op til hvert 2. minut den dag, en pakke viser "Out for delivery" (fra kl. 6 lokal tid eller, når transportøren angiver et tidsrum, fra en halv time før det åbner), mens GZYL's eller Swiss Posts egen sporing svarer — dog giver ingen af de GZYL-trin, Peek kender, den status. Ellers tjekker det hver time. Via sporingstjenester tjekker det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Når Swiss Post har overtaget, følger Peek dets tempo. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det kan give besked ved hver skanning, kun ved vigtige trin eller kun ved levering: "Important steps" dækker GZYL's to toldtrin og `Delivered`, ikke fly eller sortering. Peek kan ikke kontakte GZYL eller sælgeren for dig.

## Spørgsmål om GZYL sporing

### Hvad er GZYL (广州云链)?

GZYL er 广州云链货运代理有限公司 (Guangzhou Yunlian), en speditør i Guangzhou i Kina med en kinesisk hjemmeside på yunlianhouyun.com. Dets fragtbreve bruger 14-tegnsformatet `YL`, ti cifre og `YQ`.

### Er hvert YL…YQ-sporingsnummer fra GZYL?

Ikke automatisk. `YL`, ti cifre og `YQ` er GZYL's format — Peek angiver straks GZYL for `YL738…YQ`-numre og tjekker GZYL's sporing for andre `YL…YQ`-koder. Ni eller elleve cifre passer ikke til GZYL, og `GZXH…YQ` tilhører Xinghe Freight.

### Hvorfor viser GZYL "Delivered", når intet er ankommet?

GZYL skriver ofte en stor del af pakkens forløb på forhånd og tilføjer `Delivered` efter en fast plan, ikke fra en lokal leveringsskanning. Peek holder forudsagte trin tilbage og gør opmærksom på, at GZYL viser estimater frem for rigtige scanninger — giv sælgeren besked om, at intet er kommet frem, og spørg hvilket firma der leverer den.

### Hvem leverer GZYL-pakker i mit land?

GZYL's skanninger nævner aldrig det lokale leveringsfirma (kun i Schweiz og Liechtenstein kan Peek overdrage pakken til Swiss Post). Tjek 渠道转单号 (overførselsnummer) på GZYL's side, eller spørg sælgeren om den lokale transportør og dens sporingsnummer.

### Hvordan kontakter jeg GZYL om en bortkommet eller forsinket pakke?

Kontakt sælgeren eller markedspladsen først. Selvom yunlianhouyun.com viser en kinesisk 24-timers hotline, WeChat og eftersalgs-QQ til erhvervskunder (sælgere), offentliggør GZYL ingen supportkanal for modtagere.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – firmanavn, kinesisk side, pakkesøgning (小包查询) på GZYL's sporing
- [广州云链货运代理有限公司 (GZYL): 联系我们 (contact)](http://yunlianhouyun.com/contact.html) – hotline, WeChat og eftersalgs-QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 pr. varetype i Irland fra 1. november 2026, uanset værdi, oven i tolden på €3, ved betaling eller før levering
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – firma- og aliasnavne, sporingen på en ren serveradresse, YL…YQ-nummerformater, YL738 genkendt straks og øvrige som svagt match, Xinghe Freight på GZYL's sporing, søgning efter nummer eller reference med bindestreger, formuleringer og stadier, platformens kinesiske linje, byer efter formuleringer, Beijing-tid, tidslinje skrevet på forhånd, svar ved ukendt nummer, sporingssidens kolonner for overførsels- og sporingsnummer, Swiss Post som eneste overdragelse, hvad Peek viser, holder tilbage og udelader
:::
