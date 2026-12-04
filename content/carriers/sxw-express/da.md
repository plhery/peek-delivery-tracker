---
title: SXW Express spor pakke: SXW-numre, scanninger og levering
description: Spor en SXW Express (Shengxingwang)-pakke fra Shenzhen: hvordan et SXW-nummer ser ud, hvor SXW's egen sporing er, hvad trinnene betyder og kontakt.
slug: sxw-express-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

SXW Express er det navn, Peek bruger for Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), et logistikfirma i Shenzhen i Kina, som sender varer til udlandet for virksomheder og netbutikker. Hvis en kinesisk butik sendte din ordre med SXW, så kig efter et nummer med SXW og tolv cifre — den form, Peek kender som SXW's — og indsæt det i feltet ovenfor. Du kan også tjekke det selv på SXW's egen sporing, som åbner fra feltet "Express Tracking" på sxwexpress.cn. Peek læser den samme sporing for dig.

## SXW Express sporingsnummer: sådan ser det ud

SXW's hjemmeside opgiver intet nummerformat. Den form, Peek kender som SXW Express', er SXW og tolv cifre, 15 tegn i alt. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `SXW000000000017` | SXW og tolv cifre: SXW Express' format. Peek genkender SXW Express med det samme. |
| `SXW00000000017` | Kun elleve cifre: ikke SXW's format. Tjek for et manglende ciffer. |
| `GFUS00000000000017` | GFUS og fjorten cifre: et nummer fra [GOFO Express](carrier:gofo). SXW's registrering kan oplyse et sådant for en pakke til USA (se nedenfor). |

Mellemrum, bindestreger og små bogstaver betyder intet, når du indsætter nummeret i Peek.

**Hvor du finder det.** Sælgeren bestiller pakken hos SXW og giver nummeret videre. Hvis du ikke kan finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Tjek det på SXW's hjemmeside.** På forsiden af sxwexpress.cn har fanen "Express Tracking" et felt med teksten "Enter your tracking number here!" og en "Track"-knap. Resultatet åbner i en ny fane, på SXW's sporing, på kinesisk. Den sporing har også en engelsk side. Ved siden af feltet linker et 17TRACK-logo til 17TRACK, en separat sporingstjeneste: det er ikke SXW's sporing.

## SXW Express sporingsstatusser forklaret

De fleste trin på SXW's sporing er på engelsk; tre er på kinesisk, og Peek viser dem på engelsk. Her er de vigtigste:

| SXW's sporing siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Parcel Data Received` | Sælgeren har sendt pakkens oplysninger. Ingen har pakken endnu. | "Label created" |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Betyder, at de elektroniske godsoplysninger er modtaget: det samme, skrevet af SXW's sporingssystem. | "Label created" |
| `到达收货点` → `Arrived at the receiving point` | Betyder, at pakken er ankommet til modtagelsespunktet: SXW har den. Dette er første scanning i deres hænder. | "Received by carrier" |
| `Parcel picked up` | Pakken er afhentet: første scanning på den fragtlinje, der transporterer den. | "Received by carrier" |
| `货物离开操作中心` → `Goods leave the operation center` | Betyder, at godset har forladt driftscentret: SXW's eget center. | "In transit" |
| `Parcel received at Shenzhen Sorting Centre.` | Et sorteringscenter i Shenzhen har pakken. | "In transit" |
| `Parcel processed at Shenzhen Sorting Centre.` | Sorteret der. | "In transit" |
| `Parcel departure in Shenzhen Sorting Centre.` | På vej ud af det sorteringscenter. | "In transit" |
| `Parcel departure in Transit Facility, Parcel Departure` | Pakken har forladt en transitterminal og er undervejs. | "In transit" |
| `Customs declaration completed` | Eksportdeklarationen i Kina er færdig, før flyet. Dette er tolden i Kina, ikke i dit land, og pakken er ikke tilbageholdt. | "In transit" |
| `Parcel is leaving Airport, Parcel Leaving Port` | Flyet forlader lufthavnen i Kina efter eksportdeklarationen. | "In transit" |

**Kinesiske og engelske linjer.** De kinesiske linjer kommer fra SXW's eget system, og de fleste engelske fra fragtlinjen, der transporterer pakken. Derfor kan to linjer sige næsten det samme: `货物电子信息已经收到` og `Parcel Data Received` betyder begge, at oplysningerne er modtaget, og `到达收货点` og `Parcel picked up` betyder begge, at nogen nu har pakken.

**Andre linjer.** SXW's sporing kan vise linjer, der ikke er i denne tabel. Peek læser en sådan linje ud fra ordene, hvor det kan, og viser den, som SXW's sporing skrev den.

**Tidspunkter.** Peek læser tider i Kina som Beijing-tid og viser dem i din enheds tidszone; fra den første linje, hvis sted ender på et andet lands kode, beholder den det lands lokale tid. Om vinteren er et trin kl. 20:00 i Beijing kl. 13:00 i Paris eller Berlin, 12:00 i London og 07:00 i New York. Et trin dateret efter det øjeblik, Peek tjekker, i Beijing-tid, venter, indtil tiden er kommet.

## Hvem leverer SXW Express-pakker

SXW's hjemmeside siger, at virksomheden tilbyder "DDU/DDP door-to-door delivery" og "local last-mile delivery", og at dens netværk dækker Europa, Amerika, Sydøstasien, Mellemøsten og Afrika. Produktlisten nævner UPS-linjer fra Hongkong, en "ARAMEX Special Line", en "Middle East and Europe small package" og en "US Express Mail Small Packet". Den oplyser ikke, hvilket firma der leverer pakken i dit land.

**Hvad Peeks kode viser.** For en pakke til USA kan SXW's registrering give et nummer fra [GOFO Express](carrier:gofo) (GFUS og fjorten cifre) ved siden af SXW's eget. Når den gør det, udpeger Peek GOFO Express som det leverende firma ("Delivery with GOFO Express") og viser nummeret samt et link til GOFO's sporing. Den eneste undtagelse er en registrering, hvis forsendelseskanal nævner et andet firma, for eksempel UPS: så nævner Peek intet leverende firma. Mens GOFO lister pakken men endnu ikke har scannet den, lyder linjen "Announced to GOFO Express, not received yet". Når GOFO's egen sporing viser en scanning, der er mindst lige så ny som SXW's seneste eller nyere, følger Peek pakken der. Når registreringens forsendelseskanal nævner [Swiss Post](carrier:swiss-post) med et gyldigt Swiss Post-nummer for en pakke til Schweiz eller Liechtenstein, overdrager Peek til Swiss Post på samme måde.

**Leveringsforsøg og afhentning.** Disse følger det leverende firmas regler, og SXW's hjemmeside angiver ingen. Spørg sælgeren, hvilket firma der leverer, og bed om dets sporingsnummer, og se [mislykket levering](guide:missed-delivery).

**Toldgebyrer i EU.** Siden 1. juli 2026 betaler varer købt online uden for EU i pakker til en værdi op til 150 € en told på 3 € pr. varetype. Siden 1. november 2026 pålægges desuden et EU-håndteringsgebyr på 2 € pr. varetype, uanset værdi. En vare betyder her de varer i en pakke, der deler samme toldklassificering og beskrivelse samt oprindelse, hvor det skal angives, uanset antal. For hvad du betaler og hvordan i Storbritannien, Irland, USA, Canada og Australien, se [pakker tilbageholdt i tolden](guide:customs).

## SXW Express-pakke udebliver eller sporing sidder fast

**Kun `Parcel Data Received` eller `货物电子信息已经收到`.** Sælgeren har oprettet forsendelsen, men ingen har scannet pakken. Hvis intet følger efter et par dage, så spørg sælgeren, om den faktisk er afsendt.

**"Waiting for SXW Express".** Peek har endnu intet trin for dit nummer: SXW's sporing kender det ikke, har ingen trin for det eller indeholder kun trin skrevet på forhånd, og de sporingstjenester, Peek spørger, har heller intet. Peek bliver ved med at tjekke. Når SXW lister forsendelsen uden scanning endnu eller kun har trin skrevet på forhånd, bliver Peek ved med at vise "Waiting for SXW Express". Når hverken SXW's sporing eller sporingstjenesterne kender nummeret, viser Peek først "Waiting for SXW Express" og efter to dage "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Sammenlign nummeret med sælgerens besked: SXW og tolv cifre.

**`Customs declaration completed`.** Det er eksportdeklarationen i Kina, før flyet, ikke tolden i dit land. Pakken er ikke tilbageholdt, så Peek viser "In transit". Hvis du senere bliver bedt om at betale importafgifter, se [pakker tilbageholdt i tolden](guide:customs).

**Intet nyt trin i dagevis.** Hvis Peek viser et GOFO Express-nummer, så tjek GOFO's sporing. Gå ellers efter butikkens leveringsestimat og spørg sælgeren, når det er overskredet. Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**Leveret, men intet kom.** Spørg det leverende firma og sælgeren. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Sælgeren bestilte pakken hos SXW, så bed sælgeren eller markedspladsen om en refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsenderen](guide:returned-to-sender).

## SXW Express telefonnummer og kundeservice

SXW's hjemmeside, sxwexpress.cn, angiver intet telefonnummer, ingen e-mail og ingen gadeadresse. Siden "Contact US" har en overskrift og intet andet, og panelet "Online Support" er tomt. Sidens medlemslogin er til konti hos SXW: du behøver ikke et for at spore en pakke.

SXW's kunde er sælgeren, så spørg sælgeren om din ordre først, og markedspladsen hvis sælgeren ikke svarer. For en pakke, som GOFO Express leverer i USA, spørg GOFO om selve leveringen.

## Spor en SXW Express-pakke med Peek

[Peek](/) genkender straks SXW Express på et nummer med SXW og tolv cifre, med "Detected carrier". Ingen anden transportør i Peeks katalog bruger den form. Hvis sælgeren gav dig et nummer i en anden form, så indsæt det alligevel: Peek følger over 4.500 transportører. For at lægge et nummer under SXW manuelt trykker du på "Change" og søger efter SXW Express (at skrive Shengxingwang eller 胜兴旺 finder den også), eller bruger "Change carrier" på en pakke, du allerede har tilføjet.

Peek spørger SXW's egen sporing — den, feltet på sxwexpress.cn åbner — uden konto, postnummer eller telefonnummer. Den viser statussen, hvert trin med sted, når sporingen opgiver et, og modtagerlandet. Den udelader navne, adresse, postnumre, vægt, antal kolli, kundereference, betalingsoplysninger, signatur og leveringsbevis, som registreringen kan indeholde. SXW's sporing giver ingen leveringsdato, så Peek viser ingen.

Peek tilbageholder ethvert trin dateret efter det øjeblik, den tjekker, og ethvert trin skrevet mere end 12 timer før det tidspunkt, det viser, eller mere end 6 timer før det i samme sekund som et sådant trin: trin skrevet på forhånd er planer, ikke scanninger. Historikken åbner da med "SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." indtil pakken er leveret eller returneret, og "Show them" viser disse trin nedtonet, hvert med "Predicted for" og dets dag, mens dagen ligger forude, og "Written in advance for", når den er passeret. Er et af dem en levering, hvis tid er kommet, og siger ingen scanning, at pakken er leveret eller returneret, tilføjer Peek under status: "SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Et sådant trin tæller aldrig som en scanning: det ændrer ingen status og sender ingen besked. Når SXW's sporing ikke kender dit nummer eller ikke kan nås, spørger Peek sporingstjenester i stedet og viser deres kopi af trinnene med deres egne ord.

Bortset fra overdragelserne til GOFO Express og Swiss Post ovenfor bliver Peek hos SXW's sporing. Hvis sælgeren giver dig det leverende firmas nummer, tilføj det i Peek som en egen pakke.

Mens du har pakken åben, eller på dens leveringsdag med beskeder slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 06:00 lokal tid på leveringsdagen, så længe SXW Express' egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers, og efter to dage uden nyt (12 timer, mens pakken stadig viser "Label created" eller "Received by carrier"), hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked om hver scanning, kun vigtige trin eller kun leveringen. "Important steps" dækker told, problemer, leveringsrunden, mislykkede leveringer, afhentning, leveringen og returer, så ingen af trinnene i tabellen ovenfor udløser en besked, inklusive `Customs declaration completed`. "Delivery only" dækker leveringsrunden og leveringen. Peek kan ikke kontakte SXW Express eller sælgeren for dig.

## Spørgsmål om sporing med SXW Express

### Hvad er SXW Express?

Det navn, Peek bruger for Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), på sxwexpress.cn. Hjemmesiden beskriver virksomheden som en samlet grænseoverskridende logistikleverandør i Shenzhen: sø- og luftfragt, tog til Europa, international ekspres og dør-til-dør-levering for eksportører og netbutikker.

### Hvor kan jeg selv spore en SXW Express-pakke?

I feltet "Express Tracking" på forsiden af sxwexpress.cn: skriv nummeret og tryk på "Track". SXW's sporing åbner på kinesisk, med en engelsk side også. 17TRACK-logoet ved siden af feltet fører til en separat sporingstjeneste.

### Hvad betyder "Customs declaration completed" i SXW-sporing?

At eksportdeklarationen i Kina er færdig, før flyet. Peek viser det som "In transit": det er tolden i Kina, ikke i dit land, og pakken er ikke tilbageholdt.

### Hvem leverer SXW Express-pakker i mit land?

SXW's hjemmeside siger det ikke. For en pakke til USA kan SXW's registrering give et GOFO Express-nummer: Peek udpeger da GOFO og følger pakken videre der, når GOFO har scannet den. Spørg ellers sælgeren, hvilket firma der leverer, og om dets sporingsnummer.

### Hvem kontakter jeg om en bortkommet SXW Express-pakke?

Sælgeren, du bestilte fra: den bestilte pakken hos SXW. SXW's hjemmeside opgiver intet telefonnummer eller e-mail. Hvis sælgeren ikke svarer, åbn en sag på markedspladsen.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (forside)](http://www.sxwexpress.cn/) – firmanavn, feltet "Express Tracking", der åbner SXW's sporing i ny fane, 17TRACK-logolink ved siden af, medlemslogin, produkter, kort firmabeskrivelse med "DDU/DDP door-to-door delivery"
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – baseret i Shenzhen, grænseoverskridende logistik, sø, luft, jernbane og ekspres, DDP/DDU-levering og "local last-mile delivery", netværk i Europa, Amerika, Sydøstasien, Mellemøsten og Afrika
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – produktliste: UPS-linjer fra Hongkong, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktside uden telefonnummer, e-mail eller adresse, tomt "Online Support"-panel
- [SXW Express: 会员登录 (medlemslogin)](http://www.sxwexpress.cn:8082/) – firmanavn på kinesisk i SXW's sporingssystem
- [SXW Express: trace (sporing, engelsk side)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – SXW's sporing på engelsk; den kinesiske side åbner fra forsidens felt
- [Europa-Kommissionen: EU's toldreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € told pr. varetype på pakker op til 150 € siden 1. juli 2026, 2 € EU-håndteringsgebyr siden 1. november 2026
- [Europa-Kommissionen: Vejledning om 3 € told og Unionens håndteringsgebyr (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – håndteringsgebyr pr. vare uanset værdi, hvad en vare er
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, SXW-nummerform, Peek læser SXW's egen sporing, trinformuleringer og stadier, Beijing-ur, trin dateret eller skrevet på forhånd holdes tilbage, sporingstjenester som reserve, GOFO Express-nummer og overdragelse medmindre postens kanal nævner anden transportør, hvad Peek viser og udelader
:::
