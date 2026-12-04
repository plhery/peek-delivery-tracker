---
title: Techlink sporing: ZHPHD-numre, statuser og hjelp
description: Spor en Techlink-pakke (智禾) fra Kina: hvordan et ZHPHD-nummer ser ut, hva skanningene betyr, hvem som leverer og hva du gjør når sporingen stopper.
slug: techlink-sporing
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) er et logistikkselskap i Shenzhen som sender pakker fra Kina til Europa og Amerika for nettselgere. Numrene starter med ZHPHD og slutter på ML: skriv inn ditt på sporingssiden til Techlink, www.techlinksz.cn/trajectory, eller i feltet over. Butikken som sendte bestillingen din gir nummeret sammen med leveringsopplysningene.

## Techlink sporingsnummer: hvordan det ser ut

Techlink publiserer ikke noe nummerformat. Fraktbrevene deres har 19 tegn: ZHPHD, seks sifre som leses som en dato (år, måned, dag), seks sifre til og ML. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, en dato, seks sifre, ML: et Techlink-fraktbrev. |
| `ZHPHD261301000000ML` | Måned 13 er ikke en dato: ikke Techlinks format. Sjekk for skrivefeil. |
| `RR482910576CN` | To bokstaver, ni sifre og CN: et nummer fra [China Post](carrier:china-post), ikke Techlink. |

Små bokstaver og mellomrom spiller ingen rolle når du limer inn nummeret i Peek. Hvis du har et nummer i et annet format, se [formater på sporingsnumre](guide:tracking-number-formats).

**Hvor du finner det.** Kundene til Techlink er selgere. Forsiden sier at småpakkelinjene til Europa og Amerika betjener selgere på Amazon, Walmart og «TK» samt uavhengige nettbutikker. Den nevner ikke AliExpress, Temu eller Shein. Selgeren bestiller forsendelsen og sender nummeret videre, vanligvis i forsendelses-e-posten eller på ordresiden din. Finner du det ikke, se [hvordan du finner sporingsnummeret](guide:find-tracking-number).

## Forklaring av Techlinks sporingsstatuser

Sporingssiden til Techlink tar opptil 40 numre om gangen, ett per linje eller atskilt med komma. Siden er på kinesisk, selv etter at du bytter menyen til engelsk. For hvert nummer viser den siste skanning, hvor mange skanninger som finnes (`条轨迹`, «skanninger») og landene pakken går fra og til på kinesisk. Klikk på raden, eller på `展开全部` («utvid alle»), for å se hver skanning med tid og sted.

Et farget tegn foran hvert nummer oppsummerer siste skanning: ▤ på Techlinks lager, ➤ på vei eller ute til levering, en grønn ✓ levert, et rødt ! et problem som en mislykket levering, og ? ingenting funnet.

Techlink publiserer ingen liste over skanningene sine. Den registrerer hver enkelt på engelsk og kinesisk, med tidspunkt og for de fleste land. Linjene som er sett i sporingen hittil:

| Techlink skriver | Hva det betyr for deg |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Selgeren har sendt ordredetaljene til Techlink. Techlink har ikke pakken ennå. |
| `Parcel has been received and processed at original facility` (仓库入库) | Pakken er registrert inn på lageret til Techlink i Kina. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Den er pakket for utenlandslinjen og i ferd med å forlate Kina. |
| `Departed from the original facility` | Den har forlatt lageret til Techlink i Kina. |
| `Export customs declaration completed` | Fastlands-Kinas eksportdeklarasjon, registrert etter at pakken forlot lageret. Pakken holdes ikke i tollen. |
| `Parcel is in transit to origin airport` | På vei i Kina, fra lageret til avreiseflyplassen. |
| `Depart from the original airport` | Flyet har lettet fra flyplassen i Kina. |
| `Arrive at the destination airport` | Flyet har landet i mottakerlandet. Importfortolling kommer deretter. |
| `Shipment Received at Facility` | Den har nådd en sentral i mottakerlandet etter flyvningen. |
| `Your shipment has arrived at sorting center` | Den er på en sorteringssentral i mottakerlandet etter flyvningen. |
| `Your shipment has been processed at sorting center and ready for shipping` | Sorteringssentralen har sortert den for neste etappe. |
| `Your shipment has departed from the transit origin` | Den har forlatt sorteringssentralen for neste etappe. |
| `In transit, it is currently in transit to the next facility` | Den er på vei mellom to anlegg i mottakerlandet. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | For en pakke til Australia: J&T Express Australia har overtatt den fra Techlink etter flyvningen. Kundeservicenummeret til J&T kan følge etter. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australias skanning: den har forlatt en transittsentral for neste etappe. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australias skanning: den er på en distribusjonssentral og klargjøres for neste etappe. |

I Peek er pakkens status «Label created» etter første linje, «Received by carrier» etter den andre og «In transit» etter hvilken som helst av de andre.

For et nummer siden ikke kjenner, viser den `查询不到轨迹` («ingen sporing funnet»), `未知 → 未知` (ukjente land) og `暂无最新轨迹` («ingen siste skanning ennå»).

## Hvem leverer Techlink-pakker

Techlink oppgir det ikke. Forsiden beskriver dør-til-dør-linjer: luftfrakt fra Kina, fortolling gjennom et eget selskap i utlandet, etablert i 2023, og levering gjennom egne kontoer hos transportører i mottakerlandet. Ingen av disse transportørene navngis på nettsiden, og sporingen oppgir ikke noe transportørnavn. I Italia viser likevel historikker Peek har lest pakker som går til [iMile](carrier:imile): sporingen til Techlink videresender iMiles linjer, som starter med sentralens navn i parentes, som i `【Milan center】Parcel shipped to【VEN 07】.` I Australia tar [J&T Express Australia](carrier:j-and-t-au) over pakker fra Techlink etter flyvningen: skanningene deres vises i Techlinks historikk fra `The parcel has been successfully picked up and is being prepared for transportation.` (se tabellen over). I USA videresender Techlink skanningene fra [YWE](carrier:ywe), som leverer enkelte pakker der, for eksempel `Parcel departed from Facility.` og `Parcel received by local Facility.` (leveringsstasjonen deres), helt frem til `Parcel is out for delivery.` eller en mislykket levering.

Oppføringene i sporingen kan inneholde den leverende transportørens eget nummer, men uten navnet på transportøren, og siden til Techlink har ikke noe felt for det. Når du vet hvilken transportør som leverer, har sporingen dens resten, og reglene dens gjelder for leveringsforsøk, hentelapper, hentesteder og oppbevaringstid. Techlink publiserer ingen av disse.

Dør-til-dør-ekspresstjenesten til Techlink leveres med betalt toll (DDP) eller ubetalt toll (DDU). Hvilken variant selgeren bestilte avgjør om du kan måtte betale importavgifter: se [pakker som holdes i tollen](guide:customs).

## Techlink-pakke kommer ikke frem eller sporingen står stille

**Bare `Parcel electronic information received`.** Selgeren har bestilt sendingen, men den har ikke nådd lageret til Techlink. Hvis det ikke kommer noe mer på flere dager, spør selgeren om den er sendt.

**Står fast etter `Arrive at the destination airport`.** Flyet har landet i landet ditt. Importtoll og overlevering til den lokale transportøren kommer deretter og kan gi dager uten skanning. Etter denne linjen har sporingen til Techlink hittil bare vist steg inne i mottakerlandet: en sentral, en sorteringssentral og veien videre derfra — de fem linjene som starter med `Shipment Received at Facility` i tabellen over — og for enkelte pakker den leverende transportørens egne skanninger med dens egne ord, frem til `Parcel is out for delivery.`, leveringen eller en mislykket levering. Hvis det fortsatt er stille, spør selgeren hvilken transportør som leverer i landet ditt og be om dens nummer. Mer i [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating) og [sporing av en pakke fra Kina](guide:tracking-from-china).

**Ingenting funnet.** Sjekk nummeret med selgeren: et ZHPHD-nummer har nøyaktig 19 tegn. En pakke som selgeren nettopp har bestilt, viser kanskje heller ingenting ennå.

**Tapt, skadet eller levert men ikke der.** Techlink publiserer ingen reklamasjonsprosess for mottakere. Det er selgeren som har avtalen med Techlink, så be selgeren eller markedsplassen om refusjon eller en ny pakke. Se [tapte pakker](guide:lost-parcel) og [levert, men ikke mottatt](guide:delivered-not-received); for en Amazon-bestilling, [sporing av Amazon-bestillinger](guide:amazon-orders).

## Techlink kontaktnummer og kundeservice

Nettsiden til Techlink, www.techlinksz.cn, oppgir verken telefonnummer, e-postadresse eller kontoradresse. Lenken 联系我们 (kontakt oss) leder ingen steder, og siden har verken chat eller kontaktskjema.

For alt som gjelder bestillingen din er det selgeren du skal spørre. Ved et leveringsproblem i landet ditt spør du den lokale transportøren så snart du vet hvem det er.

## Spor en Techlink-pakke med Peek

[Peek](/) navngir Techlink med én gang for et ZHPHD-nummer: ingen annen transportør i katalogen bruker den formen. Det finnes ingen Techlink-lenke å lime inn, siden sporingssiden ikke legger nummeret i adressen.

Peek leser Techlinks egen sporing, den samme som sporingssiden bruker, og viser statusen, hver skanning med landet sitt samt mottakerlandet. De engelske linjene fra Techlink vises slik selskapet skriver dem. Dets egne skanninger i Kina og enhver skanning i utlandet som begynner med navnet på en sentral i parentes (`【…】`), leses etter kinesisk tid; skanningene fra J&T Express Australia for en pakke til Australia etter Sydney-tid uansett hvilken delstat depotet ligger i; enhver annen skanning etter det aktuelle landets tid. Peek viser hver enkelt i tidssonen på enheten din. Techlink oppgir verken forventet leveringsdato, vekt eller tjenestenavn, så Peek viser ingen av delene.

Når oppføringen fra Techlink inneholder den leverende transportørens nummer, ser Peek på formen. Et internasjonalt postsendingsnummer (to bokstaver, ni sifre, to bokstaver) peker til postverket i mottakerlandet; et nummer som bare én transportør i Peeks katalog bruker, peker til den transportøren. Når Peek leser den transportørens egen sporing, spør den der og bytter til den så snart den viser fremdrift som er minst like fersk som Techlinks. Pakken beholder sitt ZHPHD-nummer og viser det andre sammen med det. Ellers blir Peek på Techlinks sporing, hvis linjer hittil slutter ved `Arrive at the destination airport` eller noen trinn senere i mottakerlandet: forvent at historikken slutter der.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil hvert 2. minutt fra kl. 06.00 lokal tid den dagen den går ut til levering så lenge Techlinks egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. For varsler velger du «Every scan», «Important steps» eller «Delivery only». Peek kan ikke kontakte Techlink eller selgeren for deg.

## Spørsmål om Techlink-sporing

### Hva er Techlink?

Techlink er 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), et selskap som sender pakker fra Kina for nettselgere, med småpakkelinjer til Europa og Amerika. Nettsiden deres er www.techlinksz.cn.

### Hva er et ZHPHD-sporingsnummer?

Et Techlink-fraktbrev: ZHPHD, seks sifre som leses som en dato, seks sifre til og ML. Spor det på sporingssiden til Techlink eller i Peek, som gjenkjenner det med én gang.

### Hvem leverer Techlink-pakker?

En transportør i landet ditt som Techlink ikke navngir; i Italia har sporingen videresendt iMiles skanninger, i USA YWEs og i Australia J&T Express Australias, som overtar pakker etter flyvningen. Sporingen kan inneholde den transportørens nummer uten navnet, så spør selgeren hvilken transportør det er, eller la Peek følge nummeret når formen avslører transportøren.

### Hvorfor har min Techlink-sporing stoppet?

Skanningene som er sett i sporingen til Techlink hittil slutter når flyet lander i landet ditt (`Arrive at the destination airport`) eller noen trinn senere, på en sentral eller sorteringssentral der eller på vei mellom to anlegg (`In transit, it is currently in transit to the next facility`); for enkelte pakker videresender Techlink også den leverende transportørens skanninger, frem til `Parcel is out for delivery.`, leveringen eller en mislykket levering. Det som skjer etter overleveringen vises i den lokale transportørens sporing, så spør selgeren om den transportøren og dens nummer, og kontakt selgeren hvis pakken er forsinket.

:::sources
- [Techlink: 智禾官网 (forside)](http://www.techlinksz.cn/) – firmanavn, småpakkelinjer til Europa og Amerika, Amazon, Walmart, TK og uavhengige butikker, DDU og DDP dør-til-dør, fortolling i utlandet og selskapet fra 2023, leveringskontoer ved destinasjonen, kontaktlenke uten mål
- [Techlink: 轨迹跟踪 (sporing)](http://www.techlinksz.cn/trajectory) – opptil 40 numre, kinesisk side, land, statussymboler, svar for et ukjent nummer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD-nummerform, skanningstekster på engelsk og kinesisk, iMiles linjer i Italia, J&T Express Australias overtakelse i Australia, YWEs skanninger i USA, svarene fra sporingen og den leverende transportørens nummer, hva Peek viser
:::
