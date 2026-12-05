---
title: Jifan-sporing: JFGJ-numre, scanninger og Beijing-tid
description: Spor en Jifan-pakke (吉凡国际物流) fra Kina til USA: JFGJ…CN-format, statusser, slutlevering med UPS, Beijing-tid og hvornår du spørger sælgeren.
slug: jifan-sporing
published: 2026-12-05
updated: 2026-12-05
---

Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, eller 吉凡国际物流) — er et logistikfirma i Shenzhen, grundlagt i 2017, der sender pakker fra Kina til USA med fly og søfragt, hvor UPS ifølge firmaet leverer pakker op til 68 kg i USA. Dets sporingsnumre følger formatet `JFGJ` + ni cifre + `CN`. Indsæt dit i feltet ovenfor eller slå det op med store bogstaver på [Jifans sporing](https://www.szjf56.cn/index/tracknumber/track).

## Jifan-sporingsnummer: sådan ser det ud

Jifans hjemmeside beskriver ikke numrene, men de har én fast form. JFGJ er firmaets initialer: 吉凡国际, Jifan Guoji, "Jifan International". Alle eksempler nedenfor er opdigtede:

| Nummer | Hvad det er |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, ni cifre og CN: et Jifan-nummer. |
| `JFGJ48291057CN` | Kun otte cifre: ikke Jifans form, og Peek nævner ikke Jifan. Tjek om der mangler et ciffer. |
| `RR482910576CN` | To bogstaver, ni cifre og CN: et [China Post](carrier:china-post)-nummer, ikke Jifans, trods samme CN-endelse. |

På peektracker.com får et JFGJ…CN-nummer, der er ét ciffer for kort, en bemærkning: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." I Peek er små bogstaver, mellemrum og bindestreger ligegyldige. På Jifans sporing skal du indtaste nummeret med store bogstaver uden mellemrum.

**Hvor du finder det.** I sælgerens forsendelsesmail eller på din ordreside. Kan du ikke finde det, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**På Jifans side.** Sporingen, 快件跟踪 (pakkesporing), har en 跟踪(Track)-knap. Den tager op til 20 numre ad gangen og finder kun pakker fra de seneste to måneder.

## Jifans sporingsstatusser forklaret

Jifans sporing er på kinesisk, men sporingslinjerne (轨迹) er på engelsk, nyeste først, hver med sit tidspunkt (时间). Over dem viser en opsummeringsrække destinationen (目的地), en status (状态) og den seneste linje. To statusser du kan møde dér:

| Sporingen siger | Hvad det betyder for dig |
| --- | --- |
| `运输途中` | Kinesisk for "undervejs". Læs linjerne nedenunder for at se, hvor pakken faktisk er. |
| `查询不到` | Kinesisk for "kan ikke findes". Sporingen har ingen pakke under dette nummer og viser ingen linjer. |

Derefter kommer Jifans egne trin i Kina, fra ordredata til flyafgangen. Ingen af dem angiver et sted. I den rækkefølge en pakke normalt møder dem:

| Jifan siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Order information received` | Sælgeren sendte pakkens oplysninger til Jifan. Jifan har ikke pakken endnu. | "Label created" |
| `Arrive at the cross border receiving point` | Jifan har nu pakken på det sted i Kina, hvor man modtager pakker til udlandet. | "Received by carrier" |
| `Goods leave the operation center` | Pakken har forladt Jifans driftscenter i Kina. | "In transit" |
| `Arrival at domestic internationality airport` | I lufthavnen i Kina før flyvningen. `internationality` er sporingens egen stavning. | "In transit" |

Efter flyvningen kommer linjerne fra Jifans agent i USA og fra det firma, der leverer: landingen, importtold og derefter sorteringscentre. I USA begynder nogle af disse linjer med by, stat og ZIP-kode. Jifans sporing kører på samme system som [CTTYEX](carrier:cttyex)'s og skriver sine linjer på samme måde, så CTTYEX's side viser de formuleringer, du kan støde på.

Peek aflæser en linje om importtoldbehandling som "At customs". Leveringsfirmaets første linje i din region forbliver "In transit", ikke en ny start: Jifan har haft pakken siden Kina. En linje om, at pakken er leveret, vises som "Delivered".

**Alle tider er Beijing-tid.** Jifans sporing skriver sine tider uden tidszone. Hver enkelt er Beijing-tid (UTC+8), også for linjerne fra USA. Datoen i Beijing skifter kl. 16:00 UTC. Derfor viser en scanning i New York efter 11:00 om vinteren (kl. 12 om sommeren), eller i Los Angeles efter 08:00 om vinteren (09:00 om sommeren), næste dags dato.

## Hvem leverer Jifan-pakker

Jifans side opregner fire linjer, alle til USA:

- **US economy small parcel** (美国经济小包-轻小件) til lette, flade genstande: under 360 g og under 1,8 cm tykke, på direkte fragtfly, leveret af UPS, overalt i USA inklusive oversøiske øer og militæradresser. Jifan siger, den kan spores hele vejen. Omkring 10 til 12 kalenderdage.
- **US air small parcel** (美国空运小包标快): 0 til 4,5 kg, på direkte fragtfly, leveret af UPS ("UPS MI", skriver Jifan), overalt i USA inklusive oversøiske øer og militæradresser. Omkring 8 til 10 kalenderdage, oplyser firmaet.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): små pakker op til 4,5 kg leveres på samme måde som flylinjen. Store, fra 4,5 til 68 kg, sendes med UPS Ground, kun til det amerikanske fastland. Omkring 20 til 25 kalenderdage.
- **Oversize by sea** (美国海运超大件专线): 100 til 2.000 kg pr. kolli, på skibe fra Matson og COSCO, derefter med lastbil til døren, kun det amerikanske fastland. Omkring 25 til 40 kalenderdage.

For sine økonomipakker og små pakker op til 4,5 kg med fly eller søfragt siger Jifan, at ét fragtbrev dækker hele turen (一单到底). Dets sporing nævner ikke det leverende firma og giver ikke et andet nummer. Hvis sælgeren også gav dig et UPS-nummer, kan du spore det hos [UPS](carrier:ups).

Jifan offentliggør ingen regler for modtagere om leveringsforsøg, beskedkort eller udleveringssteder: de tilhører det leverende firma. Se [glippede leveringer](guide:missed-delivery).

**Told.** Jifans side siger intet til modtagere om told eller afgifter. Hvad du eventuelt skylder, afhænger af dit land: se [pakker tilbageholdt i tolden](guide:customs).

## Jifan-pakke opdaterer ikke, bortkommet eller returneret

Jifans kunder er de virksomheder, der sender pakker med dem, ikke dig. Ved en forsinket, bortkommet, beskadiget eller returneret pakke skal du kontakte sælgeren eller markedspladsen først.

**`查询不到` (kan ikke findes).** Tjek nummeret for slåfejl, skriv det med store bogstaver, og spørg sælgeren, hvis det stadig fejler. Pakken viser "Waiting for Jifan", og Peek bliver ved med at tjekke. Hvis Jifan stadig ikke kender nummeret to dage senere, og ingen anden har svaret for det, viser Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Kun `Order information received`.** Jifan har ordredataene, ikke pakken. Hvis der ikke kommer noget nyt i flere dage, så spørg sælgeren, om pakken er blevet indleveret.

**Stille efter lufthavnen.** Efter `Arrival at domestic internationality airport` kommer der måske intet nyt, før pakken lander eller når tolden i USA. Søpakker tager uger, så lange pauser er normale for dem. Når en pakke undervejs ikke får en ny linje i fire dage, markerer Peek den med dagen for den nyeste linje ("No tracking update since Mon 12 Oct") og bemærker, at pakker ofte er stille på lange flyvninger, i tolden eller hen over en weekend; efter tre uger uden nyt siger Peek, at du skal spørge sælgeren i stedet. Se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) og [sporing af pakker fra Kina](guide:tracking-from-china).

**I tolden.** Jifans sporing viser ingen told eller gebyr at betale. Den kan derfor ikke bekræfte en sms eller e-mail, der beder dig betale for en Jifan-pakke. Læs [falske leverings-sms'er](guide:delivery-scam-texts), før du betaler noget.

**Bortkommet, beskadiget eller returneret.** Jifans side har intet for modtagere om erstatningskrav eller returneringer. Det fortæller sine kunder, afsenderne, at det udbetaler kompensation ved forsinkelser, og ved en bortkommet pakke refunderer fragtprisen og betaler det samme beløb oveni. Det er mellem Jifan og sælgeren: bed sælgeren om refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel), [beskadigede pakker](guide:damaged-parcel) og [returneret til afsender](guide:returned-to-sender).

**Leveret, men ikke der.** Tjek omkring dit hjem og spørg naboer, og sig det derefter til sælgeren: se [leveret men ikke modtaget](guide:delivered-not-received).

## Jifan-kontakt

På Jifans [forside](https://www.szjf56.cn/), i afsnittet 联系我们 (kontakt os):

- **Hotline**: 400-186-0001, til forespørgsler (咨询电话), et kinesisk servicenummer. Jifan oplyser ingen åbningstider og siger ikke, om der svares fra udlandet eller på engelsk.
- **E-mail**: 925930140@qq.com, en QQ Mail-adresse. Jifan siger ikke, hvem der læser den eller på hvilket sprog.
- **Kontor**: Nanwan, Longgang District, Shenzhen.

Siden er kun på kinesisk, uden kontaktformular, chat eller hjælp til modtagere. Vedrørende din ordre skal du kontakte sælgeren først.

## Spor en Jifan-pakke med Peek

[Peek](/) genkender straks Jifan ud fra et JFGJ…CN-nummer ("Detected carrier"): ingen anden fragtfører, Peek følger, bruger denne form. Et link til Jifans sporing med et JFGJ-nummer efter `nos=` virker også; indeholder linket flere numre, tager Peek det første.

For ethvert andet nummer, sælgeren har givet dig, indsætter du det alligevel: Peek følger over 5.500 fragtførere. Hvis nummerets form ikke peger på en bestemt, spørger Peek sporingstjenester, mens du tilføjer det eller lige efter. Hvis de ikke finder fragtføreren, trykker du på "Change" og vælger den, sælgeren nævner, eller bruger "Change carrier" på en pakke, du allerede har tilføjet. Peek læser kun Jifans sporing for JFGJ-numre: vælger du Jifan til et andet nummer, siger fragtførerlinjen, at Jifan "doesn’t issue numbers like this one".

Peek henter pakken fra Jifans sporing: dens status, hver linje på sporingens engelsk og landet, den er på vej til. Når en linje i USA begynder med by og stat, bruger Peek dem som scanningens sted og fjerner ZIP-koden. Hvert tidspunkt læses som Beijing-tid og vises i din enheds tidszone; på peektracker.com og i iPhone- og Android-appsene slutter historikken med "Times are in your time zone:" og dens navn.

Peeks status følger den nyeste linje, det forstår, og kun opsummeringsstatussen (`运输途中`), når det ikke forstår nogen linje. En linje, Peek ikke kender, læses ud fra sine ord.

Jifans sporing viser ingen leveringsdato, vægt, servicenavn, leverende firma eller andet nummer, så det har Peek heller ikke. Det bliver ved med at følge JFGJ-nummeret på Jifans sporing helt til slutningen.

Mens Jifans sporing svarer, tjekker Peek op til hvert 10. minut med pakken åben på skærmen, eller med notifikationer tændt, hvis levering forventes i dag. Når den ikke er på skærmen og notifikationer er slået fra, tjekkes der normalt hver time. Når kun en sporingstjeneste svarer, tjekker Peek hver time, hver 3. time når den nyeste scanning er et døgn gammel, og op til hvert 15. minut den dag pakken er ude til levering, kun mens du har den åben eller notifikationer er slået til. Ved tjek direkte hos fragtføreren selv tjekker Peek efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") hver time; både via fragtføreren og via en sporingstjeneste tjekker det hver 6. time efter syv dage uden nyt ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det kan give dig besked ved "Every scan", "Important steps" eller "Delivery only". Det kan ikke kontakte Jifan eller sælgeren for dig.

## Spørgsmål om Jifan-sporing

### Hvad er Jifan International Logistics (吉凡国际物流)?

Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司), en virksomhed i Shenzhen, som ifølge egen oplysning blev grundlagt i 2017. Den sender pakker for virksomheder fra Kina til købere i USA med fly og søfragt. Dens numre begynder med `JFGJ` og slutter på `CN`.

### Hvordan sporer jeg et JFGJ…CN-nummer?

Indsæt det i feltet ovenfor, eller skriv det med store bogstaver uden mellemrum på Jifans sporing, [快件跟踪 på szjf56.cn](https://www.szjf56.cn/index/tracknumber/track) (som tager op til 20 numre ad gangen og kun finder pakker fra de seneste to måneder).

### Hvem leverer Jifan-pakker i USA, og hvor lang tid tager det?

Jifans side siger, at UPS leverer dets små amerikanske fly-, økonomi- og Matson-søpakker (UPS Ground for søpakker på 4,5 til 68 kg; lastbil til døren for overdimensioneret gods på 100 til 2.000 kg). De opgivne tider er cirka 8 til 10 kalenderdage for USA-flyfragt, 10 til 12 for små økonomipakker, 20 til 25 for Matson-søpakker og 25 til 40 for overdimensioneret gods — ret dig efter sælgerens estimat for din ordre.

### Hvorfor ser Jifans sporingstider ud til at være en dag foran?

De er ikke forkerte: Jifans sporing udskriver hver scanning i Beijing-tid (UTC+8), selv for scanninger inde i USA. Beijing er 13 timer foran New York og 16 timer foran Los Angeles om vinteren, så en scanning efter 11:00 i New York eller 08:00 i Los Angeles viser næste dags dato. Peek viser hvert tidspunkt i din enheds tidszone.

### Hvad betyder 查询不到 på Jifans sporing?

Det er kinesisk for "kan ikke findes": ingen pakke på Jifans sporing matcher det, du indtastede. Tjek for en tastefejl, skriv nummeret med store bogstaver, og spørg sælgeren, hvis det stadig fejler. Pakker, der er ældre end to måneder, findes ikke længere på sporingen.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (forside)](https://www.szjf56.cn/) – firmanavn, grundlagt 2017, kun linjer til USA, vægte og mål, levering med UPS og UPS Ground, Matson og COSCO, dækningsområder, kalenderdage, ét fragtbrev, kompensationsløfte til kunder, hotline, e-mail, kontordistrikt
- [Jifan: 快件跟踪 (sporing)](https://www.szjf56.cn/index/tracknumber/track) – kinesisk sporing drevet af 吉凡物流, Track-knap, resultatkolonner, pakker fra de seneste to måneder, 20 numre ad gangen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – JFGJ-nummerform og initialer, sporingslink, CTTYEX's system, opsummeringsstatusser og engelske linjer, Jifans trin i Kina, dets agent og det leverende firma i udlandet, Beijing-tid, byer, stater og ZIP-koder, hvad Peek viser og udelader
:::
