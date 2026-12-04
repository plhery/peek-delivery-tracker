---
title: Techlink sporing: ZHPHD-numre, statusser og hjælp
description: Spor en Techlink-pakke (智禾) fra Kina: hvordan et ZHPHD-nummer ser ud, hvad scanningerne betyder, hvem der leverer, og hvad du gør, når sporingen stopper.
slug: techlink-sporing
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) er et logistikfirma i Shenzhen, der sender pakker fra Kina til Europa og Amerika for onlinesælgere. Dets numre starter med ZHPHD og slutter med ML: indtast dit på Techlinks sporingsside, www.techlinksz.cn/trajectory, eller i feltet ovenfor. Butikken, der sendte din ordre, giver dig nummeret sammen med forsendelsesoplysningerne.

## Techlink-sporingsnummer: sådan ser det ud

Techlink offentliggør intet nummerformat. Dets fragtbreve er på 19 tegn: ZHPHD, seks cifre der læses som en dato (år, måned, dag), yderligere seks cifre og ML. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, en dato, seks cifre, ML: et Techlink-fragtbrev. |
| `ZHPHD261301000000ML` | Måned 13 er ikke en dato: ikke Techlinks format. Tjek for tastefejl. |
| `RR482910576CN` | To bogstaver, ni cifre og CN: et [China Post](carrier:china-post)-nummer, ikke Techlinks. |

Små bogstaver og mellemrum spiller ingen rolle, når du indsætter nummeret i Peek. Hvis du har et nummer i et andet format, så se [formater på sporingsnumre](guide:tracking-number-formats).

**Hvor du finder det.** Techlinks kunder er sælgere. Forsiden siger, at småpakkelinjerne til Europa og Amerika betjener sælgere på Amazon, Walmart og "TK" samt selvstændige webshops. Den nævner ikke AliExpress, Temu eller Shein. Sælgeren booker pakken og sender nummeret videre, normalt i forsendelsesmailen eller på din ordreside. Kan du ikke finde det, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

## Forklaring af Techlinks sporingsstatusser

Techlinks sporingsside tager op til 40 numre ad gangen, ét pr. linje eller adskilt af kommaer. Siden er på kinesisk, også efter at du skifter menuen til engelsk. For hvert nummer viser den seneste scanning, hvor mange scanninger der er (`条轨迹`, "scanninger"), samt afsendelses- og modtagerland på kinesisk. Klik på rækken, eller på `展开全部` ("udvid alle"), for at se hver scanning med tidspunkt og sted.

Et farvet tegn foran hvert nummer opsummerer den seneste scanning: ▤ på Techlinks lager, ➤ på vej eller ude til levering, et grønt ✓ leveret, et rødt ! et problem som en mislykket levering, og ? intet fundet.

Techlink offentliggør ingen liste over sine scanninger. Den registrerer hver enkelt på engelsk og kinesisk med tidspunkt og for de fleste land. De linjer, der er set i sporingen indtil videre:

| Techlink skriver | Hvad det betyder for dig |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Sælgeren har sendt ordrens oplysninger til Techlink. Techlink har ikke pakken endnu. |
| `Parcel has been received and processed at original facility` (仓库入库) | Pakken er registreret ind på Techlinks lager i Kina. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Den er pakket til udlandslinjen og ved at forlade Kina. |
| `Departed from the original facility` | Den har forladt Techlinks lager i Kina. |
| `Export customs declaration completed` | Fastlandskinas eksportdeklaration, registreret efter at pakken forlod lageret. Pakken er ikke tilbageholdt i tolden. |
| `Parcel is in transit to origin airport` | Undervejs ad landevejen i Kina fra lageret til afgangslufthavnen. |
| `Depart from the original airport` | Flyet har forladt lufthavnen i Kina. |
| `Arrive at the destination airport` | Flyet er landet i modtagerlandet. Importtoldbehandling følger som næste trin. |
| `Shipment Received at Facility` | Den har nået et knudepunkt i modtagerlandet efter flyvningen. |
| `Your shipment has arrived at sorting center` | Den er på et sorteringscenter i modtagerlandet efter flyvningen. |
| `Your shipment has been processed at sorting center and ready for shipping` | Det pågældende sorteringscenter har sorteret den til næste etape. |
| `Your shipment has departed from the transit origin` | Den har forladt sorteringscentret til næste etape. |
| `In transit, it is currently in transit to the next facility` | Den er undervejs mellem to anlæg i modtagerlandet. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | For en pakke til Australien: J&T Express Australia har overtaget den fra Techlink efter flyvningen. J&T's kundeservicenummer kan følge. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australias scanning: den har forladt et transitcenter til næste etape. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australias scanning: den er på et distributionscenter og gøres klar til næste etape. |

I Peek er pakkens status "Label created" efter første linje, "Received by carrier" efter den anden og "In transit" efter enhver af de øvrige.

For et nummer den ikke kender, viser siden `查询不到轨迹` ("ingen sporing fundet"), `未知 → 未知` (ukendte lande) og `暂无最新轨迹` ("endnu ingen seneste scanning").

## Hvem leverer Techlink-pakker

Det oplyser Techlink ikke. Forsiden beskriver dør-til-dør-linjer: luftfragt fra Kina, toldbehandling gennem et eget selskab i udlandet, oprettet i 2023, og levering gennem egne konti hos transportører i modtagerlandet. Ingen af disse transportører nævnes på hjemmesiden, og sporingen viser intet transportørnavn. I Italien viser historikker, Peek har læst, dog pakker på vej til [iMile](carrier:imile): Techlinks sporing videresender iMiles linjer, der starter med centrets navn i parentes, som `【Milan center】Parcel shipped to【VEN 07】.` I Australien overtager [J&T Express Australia](carrier:j-and-t-au) pakker fra Techlink efter flyvningen: dens scanninger vises i Techlinks historik fra `The parcel has been successfully picked up and is being prepared for transportation.` (se tabellen ovenfor). I USA videresender Techlink scanninger fra [YWE](carrier:ywe), som leverer nogle pakker der, såsom `Parcel departed from Facility.` og `Parcel received by local Facility.` (dets leveringsstation), helt frem til `Parcel is out for delivery.` eller en mislykket levering.

Sporingens optegnelser kan indeholde den leverende transportørs eget nummer, men uden transportørens navn, og Techlinks side har intet felt til det. Når først du ved, hvilken transportør der leverer, har dens sporing resten, og dens regler gælder for leveringsforsøg, afhentningskort, pakkeshops og opbevaringstid. Techlink offentliggør ingen af disse.

Techlinks dør-til-dør-ekspres fås med betalt told (DDP) eller ubetalt told (DDU). Hvilken sælgeren bookede afgør, om du kan komme til at betale importafgifter: se [pakker tilbageholdt i tolden](guide:customs).

## Techlink-pakke kommer ikke frem eller sporingen sidder fast

**Kun `Parcel electronic information received`.** Sælgeren har booket pakken, men den er ikke nået frem til Techlinks lager. Hvis der ikke følger noget efter flere dage, så spørg sælgeren, om den er sendt.

**Sidder fast efter `Arrive at the destination airport`.** Flyet er landet i dit land. Importtold og overdragelse til det lokale fragtfirma følger nu og kan give dage uden scanning. Efter denne linje har Techlinks sporing indtil videre kun vist trin inde i modtagerlandet: et knudepunkt, et sorteringscenter og vejen videre derfra — de fem linjer, der starter med `Shipment Received at Facility` i tabellen ovenfor — og for nogle pakker den leverende transportørs egne scanninger med dens egne ord, frem til `Parcel is out for delivery.`, leveringen eller en mislykket levering. Hvis der fortsat ikke sker noget, så spørg sælgeren, hvilken transportør der leverer i dit land, og bed om dens nummer. Mere i [hvorfor sporingen stopper med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**Intet fundet.** Tjek nummeret med sælgeren: et ZHPHD-nummer har præcis 19 tegn. En pakke, som sælgeren lige har booket, viser muligvis heller ikke noget endnu.

**Bortkommet, beskadiget eller leveret men ikke der.** Techlink offentliggør ingen reklamationsproces for modtagere. Sælgeren har kontrakten med Techlink, så bed sælgeren eller markedspladsen om tilbagebetaling eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [leveret men ikke modtaget](guide:delivered-not-received); for en Amazon-ordre, [sporing af Amazon-ordrer](guide:amazon-orders).

## Techlink kontaktnummer og kundeservice

Techlinks side, www.techlinksz.cn, oplyser hverken telefonnummer, e-mailadresse eller kontoradresse. Linket 联系我们 (kontakt os) fører ingen vegne, og siden har hverken chat eller kontaktformular.

For alt omkring din ordre er det sælgeren, du skal spørge. Ved et leveringsproblem i dit land spørger du den lokale transportør, når du ved, hvem det er.

## Spor en Techlink-pakke med Peek

[Peek](/) genkender Techlink med det samme ved et ZHPHD-nummer: ingen anden transportør i kataloget bruger den form. Der er intet Techlink-link at indsætte, da sporingssiden ikke sætter nummeret i adressen.

Peek læser Techlinks egen sporing, den samme som sporingssiden bruger, og viser statussen, hver scanning med sit land samt modtagerlandet. Techlinks engelske linjer vises, som virksomheden skriver dem. Dets egne scanninger i Kina samt enhver scanning i udlandet, der begynder med et centers navn i parentes (`【…】`), læses efter kinesisk tid; J&T Express Australias scanninger for en pakke til Australien efter Sydneytid uanset hvilken delstat depotet ligger i; enhver anden scanning efter det pågældende lands tid. Peek viser hver enkelt i din enheds tidszone. Techlink giver hverken forventet leveringsdato, vægt eller tjenestenavn, så Peek viser intet af det.

Når Techlinks optegnelse indeholder den leverende transportørs nummer, ser Peek på dets form. Et internationalt postforsendelsesnummer (to bogstaver, ni cifre, to bogstaver) peger på modtagerlandets postvæsen; et nummer, som kun én transportør i Peeks katalog bruger, peger på den transportør. Når Peek læser den transportørs egen sporing, spørger den der og skifter til den, så snart den viser fremskridt lige så nye som Techlinks. Pakken beholder sit ZHPHD-nummer og viser det andet sammen med det. Ellers bliver Peek på Techlinks sporing, hvis kendte linjer indtil videre slutter ved `Arrive at the destination airport` eller få trin senere i modtagerlandet: forvent, at historikken slutter der.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 06.00 lokal tid på den dag den går ud til levering, så længe Techlinks egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Efter to dage uden nyt (12 timer så længe pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Til notifikationer vælger du "Every scan", "Important steps" eller "Delivery only". Den kan ikke kontakte Techlink eller sælgeren for dig.

## Spørgsmål om Techlink-sporing

### Hvad er Techlink?

Techlink er 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), et firma der sender pakker fra Kina for onlinesælgere med småpakkelinjer til Europa og Amerika. Dets side er www.techlinksz.cn.

### Hvad er et ZHPHD-sporingsnummer?

Et Techlink-fragtbrev: ZHPHD, seks cifre der læses som en dato, yderligere seks cifre og ML. Spor det på Techlinks sporingsside eller i Peek, som genkender det med det samme.

### Hvem leverer Techlink-pakker?

En transportør i dit land, som Techlink ikke nævner; i Italien har dens sporing videresendt iMiles scanninger, i USA YWE's og i Australien J&T Express Australias, som overtager pakker efter flyvningen. Sporingen kan indeholde den transportørs nummer uden navnet, så spørg sælgeren, hvilken transportør det er, eller lad Peek følge nummeret, når dets form afslører transportøren.

### Hvorfor er min Techlink-sporing stoppet?

De scanninger, der er set på Techlinks sporing indtil videre, slutter når flyet lander i dit land (`Arrive at the destination airport`) eller få trin senere, på et knudepunkt eller sorteringscenter der eller undervejs mellem to anlæg (`In transit, it is currently in transit to the next facility`); for nogle pakker videresender Techlink også den leverende transportørs scanninger, frem til `Parcel is out for delivery.`, leveringen eller en mislykket levering. Hvad der sker efter overdragelsen vises i den lokale transportørs sporing, så spørg sælgeren om den transportør og dens nummer, og kontakt sælgeren, hvis pakken er forsinket.

:::sources
- [Techlink: 智禾官网 (forside)](http://www.techlinksz.cn/) – firmanavn, småpakkelinjer til Europa og Amerika, Amazon, Walmart, TK og selvstændige butikker, DDU og DDP dør-til-dør, toldbehandling i udlandet og selskabet fra 2023, leveringskonti ved destinationen, kontaktlink uden mål
- [Techlink: 轨迹跟踪 (sporing)](http://www.techlinksz.cn/trajectory) – op til 40 numre, kinesisk side, lande, statussymboler, svar for et ukendt nummer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD-nummerformat, scanningstekster på engelsk og kinesisk, iMiles linjer i Italien, J&T Express Australias overtagelse i Australien, YWE's scanninger i USA, sporingens svar og den leverende transportørs nummer, hvad Peek viser
:::
