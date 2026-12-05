---
title: HYWL sporing: Huiyi Logistics TRK-numre og scanninger
description: Spor en HYWL-pakke (Huiyi Logistics, 汇一物流) fra Kina: hvordan TRK-numre ser ud, hvad engelske og kinesiske scanninger betyder og hvem du spørger.
slug: hywl-sporing
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) er 深圳市汇一物流有限公司, et logistikselskab i Shenzhen, Kina, som sender pakker til udlandet for onlinesælgere. Hvis en butik sendte din ordre med HYWL, består dit nummer af TRK og tolv tegn mere, eller fire bogstaver, to cifre, D, fire cifre og fire bogstaver: indsæt det i feltet ovenfor. HYWL's egen sporing ligger på dets hjemmeside på kinesisk, og trinene kommer på engelsk, kinesisk eller begge dele. HYWL nævner ikke det selskab, der leverer i dit land.

## HYWL sporingsnummer: hvordan det ser ud

HYWL's numre findes i to opsætninger, begge 15 tegn lange. Med opdigtede tegn:

| Nummer | Hvad det er |
| --- | --- |
| `TRK000000000000` | TRK og tolv tegn, hvert et ciffer eller et bogstav fra A til F: den opsætning HYWL's hjemmeside giver som eksempel. |
| `AAAA00D0000AAAA` | Fire bogstaver, to cifre, D, fire cifre og fire bogstaver: HYWL's anden opsætning. |
| `TRK00000000000` | Kun elleve tegn efter TRK: ikke HYWL's format. Tjek om et tegn mangler. |

Ingen anden transportør i Peeks katalog bruger nogen af opsætningerne, men begge er kun svage match, så Peek tjekker hos HYWL's sporing, før det regner et nummer som HYWL's (mere nedenfor). Mellemrum, bindestreger og små bogstaver betyder ikke noget i Peek. HYWL's egen sporing læser nummeret præcis som indtastet, så skriv det der med store bogstaver.

**Hvor du finder det.** Sælgeren booker pakken hos HYWL og sender nummeret videre i sin forsendelsesmail eller på din ordreside. Kan du ikke finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Et sporingslink.** Et link til HYWL's sporing, der slutter med `?number=` eller `?trackingNumber=` og et nummer, åbner den ene pakke. Indsæt hele linket i Peek: det læser nummeret og placerer straks pakken under Huiyi Logistics.

## Forklaring af HYWL sporingsstatusser

HYWL's historik giver hvert trin en status og en formulering. Sporingen viser pakkens status øverst, derefter hvert trins tidspunkt, formulering og sted, med det ældste først. Statusserne:

| HYWL's status | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Picked Up` | HYWL har pakken. | "Received by carrier" |
| `In Transit` | Alt fra afgang fra HYWL's indleveringssted i Kina til turen inde i dit land. | "In transit" |
| `Customs` | Et toldtrin. Dem i Peeks kode angiver, at Kinas eksporttold er afsluttet. | "In transit" for dem, "At customs" for ethvert andet |
| `Out for Delivery` | Ude til levering. | "Out for delivery" |
| `Delivered` | Leveret. | "Delivered" |

Formuleringerne siger mere. I den rækkefølge en pakke får dem:

| HYWL skriver | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) har taget imod pakken. Det er første trin med en by og en kontorkode. | "Received by carrier" |
| `Departed Pickup Point`, `离开收寄点` | Den har forladt stedet, hvor HYWL tog imod den. | "In transit" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | På et behandlingscenter i Kina og derefter afsendt derfra. | "In transit" |
| `邮件到达处理中心`, `邮件离开处理中心` | Ankommet til et behandlingscenter og derefter forladt det. | "In transit" |
| `Received by Carrier`, `承运商接收` | Transportøren på HYWL's rute har modtaget pakken fra HYWL. Det er ikke en ny forsendelse. | "In transit" |
| `Departure from`, `启运` | Forladt stedet nævnt i parentes. | "In transit" |
| `In Transit`, `快件在该国内转运中, 干线中转` | Undervejs. Den kinesiske tekst siger, at den bevæger sig inden for Kina på hovedlinjen. | "In transit" |
| `Customs Clearance Completed`, `出口清关完成` | Kinas eksporttold er færdig. Ikke dit lands told. | "In transit" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Forladt en international hub og derefter nået en transithub på vejen. | "In transit" |
| `Arrival at` | Ankommet til destinationslandet, nævnt med sin landekode i parentes. | "In transit" |
| `邮件在该国内转运中` | Undervejs inden for destinationslandet. | "In transit" |
| `Arrival at Processing Center`, `Departure from Processing Center` | På et behandlingscenter i dit land og derefter forladt det, med din by i parentes. | "In transit" |
| `Dispatching`, `出门投递` | Ude til levering. | "Out for delivery" |
| `Delivered`, `已妥投` | Leveret. | "Delivered" |

**Steder.** HYWL's trin i dit land nævner din by og dit postnummer, og første trin en by og en kontorkode. Som sted for hvert trin bruger Peek kun byen, men trinnets tekst beholder postnummeret og ethvert navn efter "signed by" eller 签收人, sådan som HYWL skriver dem. Et delt link viser leveringen som "Delivered" og udelader de andre trin, der nævner din by og dit postnummer.

**Trin på to sprog.** Når HYWL skriver et trin på engelsk og derefter på kinesisk med samme sted (for eksempel `Dispatching`, derefter `出门投递`), beholder Peek kun den engelske halvdel med stedet i skarpe parenteser.

**Tider.** HYWL's sporing udskriver hver tid uden tidszone. Trin hvis sted står på kinesisk, eller ligger i Shenzhen, Guangzhou, Dongguan, Huizhou eller Hongkong, står i Beijing-tid: om vinteren er 20:00 dér middag i London og kl. 7 om morgenen i New York.

**Fremdaterede trin.** HYWL's sporingsside oplyser, at medarbejderne opretter ordrerne og vedligeholder sporingen i et internt backoffice. Dens historik kan rumme trin dateret senere end det øjeblik, du kigger, og HYWL's sporing viser dem alligevel under en status, der også kan være forud. Peek tilbageholder hvert sådant trin fra HYWL's sporing, indtil dets tidspunkt er passeret: et trin i Kina efter Beijing-tid, alle andre læst som UTC. Peek retter sig efter de trin, det beholder, ikke efter HYWL's status. Et fremdateret trin er endnu ikke sket, heller ikke `Delivered`.

## Hvem leverer HYWL-pakker

HYWL's hjemmeside siger, at selskabet tilbyder ruter med levering i udlandet, men det nævner intet leveringsfirma, og HYWL's sporing giver hverken firmaet eller dets nummer til pakken. Peeks kode nævner heller ingen for noget land. Derfor ved Peek ikke, hvem der leverer HYWL-pakker i USA, Storbritannien, Irland, Canada eller Australien, og kan ikke overdrage pakken til dem.

HYWL's egne trin går helt frem til leveringen: `Dispatching`, derefter `Delivered`. Peek fandt ingen HYWL-leveringstider og ingen regler for leveringsforsøg, adviseringer, udleveringssteder eller opbevaringstid: de hører under det leverende selskab. Hvis en levering går galt, spørg sælgeren hvilket selskab der leverer din ordre og om dets sporingsnummer, og se derefter [mislykket levering](guide:missed-delivery).

## HYWL-pakke kommer ikke frem eller sporing sidder fast

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** HYWL's sporing siger dette, når den ikke kan finde nummeret eller ikke kan svare: "kan ikke hente sporingen lige nu, tjek at nummeret er rigtigt eller prøv igen senere". Tjek nummeret tegn for tegn med store bogstaver. Hvis intet dukker op efter et par dage, spørg sælgeren om pakken virkelig er afsendt.

**"已查到单号，暂无更多轨迹节点。"** "Nummer fundet, ingen flere sporingstrin lige nu": ordren findes, men HYWL har endnu ikke lagt trin ind på den. Spørg sælgeren, hvornår pakken blev indleveret.

**HYWL's sporing viser mere end Peek.** Peek tilbageholder trin på HYWL's sporing dateret efter det tidspunkt, hvor Peek tjekker, så HYWL's side kan vise trin, som Peek ikke gør. Tjek deres tidspunkter: et fremdateret trin er ikke sket endnu. Gå efter butikkens leveringsestimat, og kontakt sælgeren når det er passeret. Mere i [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**Intet efter `Arrival at`.** Pakken er nået frem til dit land. I Irland og resten af EU betaler en onlineordre fra uden for EU €3 i told pr. varetype ved en værdi på €150 eller derunder (siden 1. juli 2026) samt, siden 1. november 2026, et EU-håndteringsgebyr på €2 pr. varetype uanset værdi. HYWL oplyser ikke, hvem der betaler dem. Bliver du bedt om at betale importafgifter, se [pakker tilbageholdt i tolden](guide:customs). Hvis den står stille i dagevis, spørg sælgeren hvilket selskab der leverer den og under hvilket nummer.

**`Delivered`, men intet kom.** Tjek først trinnets tidspunkt: ligger det stadig fremme i tiden, er trinnet ikke sket. Er det passeret, giv sælgeren besked og spørg hvilket selskab der leverede. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Sælgeren bookede pakken hos HYWL, så det er sælgeren eller markedspladsen, du skal bede om refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## HYWL kontaktnummer og kundeservice

Aflæst 30. oktober 2026 er HYWL's hjemmeside på kinesisk og skrevet til sælgere, der booker forsendelser. Den angiver en adresse i distriktet Yantian i Shenzhen og 待补充 ("tilføjes senere"), hvor telefonnummer og e-mail burde stå.

Sælgeren bookede pakken hos HYWL og er den, du skal spørge om din ordre, og markedspladsen hvis sælgeren ikke svarer.

## Spor en HYWL-pakke med Peek

[Peek](/) kan ikke være sikker på et HYWL-nummer alene ud fra formen. Indsæt det alligevel: Peek følger over 5.500 transportører. Mens du tilføjer det, spørger Peek HYWL's sporing ("Checking tracking services…") og viser "Huiyi Logistics has this parcel.", når sporingen kender nummeret. Tryk ellers på "Change" og vælg Huiyi Logistics under "Fits this number" (at skrive HYWL eller 汇一物流 finder den også), eller brug "Change carrier" på en pakke, du allerede har tilføjet.

Tilføjer du et TRK-nummer uden at vælge transportør, og HYWL ikke lister det endnu, viser Peek "Probably Huiyi Logistics" og "Waiting for Huiyi Logistics’s first scan" og bliver ved med at spørge. Efter en uge beder den dig tjekke nummeret eller vælge en anden transportør.

Peek viser status, hvert trin med dets sted og destinationslandet, når HYWL's post giver det. Den læser trin i Kina i Beijing-tid, udleder de øvriges ur ud fra sted eller etape, og viser hver tid i din enheds tidszone, nyeste først; på peektracker.com og i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og zonens navn. Den udelader oprindelseslandet. Mens pakken er på vej, kan ruten på dit eget kort ende i din by; delte links viser den ikke. HYWL giver ingen forventet leveringsdato, vægt, leverende selskab eller dets nummer, afsender- eller modtagernavn eller leveringsbevis, så Peek viser intet af det.

Når HYWL's sporing ikke kan nås, spørger Peek sporingstjenester i stedet og viser den historik, de rummer, med deres ord. Deres kopier kan vise fremdaterede trin, men et trin dateret mere end en time efter Peeks tjek bliver aldrig pakkens status. Tjek derfor hvert trins tidspunkt.

Peek bliver hos HYWL's sporing: hvis sælgeren giver dig det leverende selskabs nummer, så tilføj det som en pakke for sig. Mens du har pakken åben, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 10. minut. Med `Dispatching` eller `出门投递` viser pakken "Out for delivery", og under samme betingelser tjekker Peek op til hvert 2. minut, men kun mens HYWL's egen sporing svarer, på det trins dag og fra kl. 6:00 lokal tid; mens sporingstjenester svarer, er det hver time, hver 3. time efter en stille dag, og op til hvert 15. minut den dag, kun mens du har pakken åben eller notifikationer på. Ellers, og efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier"), tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give besked ved hver scanning, kun vigtige trin eller kun leveringen: "Important steps" dækker `Dispatching` og `Delivered`, ikke HYWL's eksporttold eller sortering. Peek kan ikke kontakte HYWL eller sælgeren for dig.

## Spørgsmål om HYWL sporing

### Hvad er HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), et logistikselskab i Shenzhen, Kina. Det oplyser, at det blev grundlagt i 2013 og sender pakker til udlandet for grænseoverskridende onlinesælgere og handelsselskaber. Dets numre starter med TRK eller har et D mellem cifre.

### Hvor kan jeg spore en HYWL-pakke?

I feltet ovenfor, eller på HYWL's sporing på szhywl.it.com på kinesisk: skriv nummeret med store bogstaver og tryk på 官网查询. Den anden knap, 17TRACK 查询, åbner samme nummer på sporingstjenesten 17TRACK.

### Hvad betyder 出门投递 og 已妥投 i HYWL-sporingen?

出门投递 er ude til levering, `Dispatching` i HYWL's engelske ordlyd. 已妥投 er leveret: `Delivered`. Tjek trinnets tidspunkt: HYWL's sporing viser også fremdaterede trin, og de er endnu ikke sket.

### Hvem leverer HYWL-pakker i mit land?

HYWL oplyser det ikke, og dets sporing giver intet leveringsfirma eller nummer; Peeks kode nævner heller intet. Spørg sælgeren hvilket selskab der leverer din ordre.

### Hvem kontakter jeg om en manglende HYWL-pakke?

Sælgeren du bestilte fra: denne bookede pakken hos HYWL. HYWL's hjemmeside angiver intet telefonnummer eller e-mail, kun 待补充 ("tilføjes senere").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – firmanavn, Shenzhen, 2013, kunder og ydelser, levering i udlandet, sporingens to knapper, adresse i Yantian, telefon og e-mail "tilføjes senere"
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – offentlig sporing, ordrer og sporing vedligeholdt i backoffice, beskeder, tider udskrevet som gemt, linket der åbner én pakke
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 told pr. varetype op til €150 siden 1. juli 2026, €2 håndteringsgebyr siden 1. november 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, nummeropsætninger og deres svage match, links, koder, formuleringer og stadier, engelsk del af tosprogede trin, steder og postnumre, Beijing-ur, fremdaterede trin holdt tilbage, intet leverende selskab, hvad Peek viser og udelader
:::
