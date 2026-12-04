---
title: Meiteshun spårning: AMTS-nummer, statusar och kontakt
description: Spåra ett Meiteshun Logistics (MTSCN / 美特顺) paket från Shenzhen: AMTS…FS-nummer, förskrivna leveranssteg, lokal leverans och vem du kontaktar.
slug: meiteshun-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, `深圳市美特顺物流有限公司`) är en gränsöverskridande speditör i Shenzhen, Kina, vars fraktsedlar har formatet `AMTS`, nio siffror och `FS`. Klistra in ditt `AMTS…FS`-nummer i rutan ovan för att spåra din beställning och filtrera bort steg skrivna i förväg: Meiteshuns spårning skriver hela paketets tidslinje — inklusive `Delivered` — redan när ordern skapas, så en rad med `Delivered` på dess sida bevisar inte i sig att ditt paket har kommit fram.

## Meiteshun-spårningsnummer: hur det ser ut

Meiteshuns fraktsedlar består av `AMTS`, nio siffror och `FS`. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `AMTS000000017FS` | `AMTS`, nio siffror och `FS`: en Meiteshun-fraktsedel. |
| `AMTS00000001FS` | Endast åtta siffror: inte Meiteshuns format. Kontrollera om en siffra saknas. |
| `RR482910576CN` | Två bokstäver, nio siffror och `CN`: ett [China Post](carrier:china-post)-nummer, inte Meiteshuns. |

Gemener och mellanslag spelar ingen roll när du klistrar in det i Peek.

**Var du hittar det.** Säljaren bokar paketet hos Meiteshun och ger dig numret. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number) (på engelska).

**En butiksreferens.** Meiteshuns spårning hittar också en beställning via säljarens egen referens, inskriven exakt som den gavs inklusive bindestreck, och visar då `AMTS`-numret.

**En länk med siffror i stället för ett namn.** Meiteshuns spårning körs på en ren serveradress över vanlig HTTP, inte på en webbdomän. En länk dit har den numeriska adressen där sidans namn annars står och innehåller `trackIndex.htm`, `documentCode=` och ditt nummer eller din referens: du kan klistra in den i Peek precis som den är.

## Meiteshun-spårningsstatusar förklarade

Varje Meiteshun-order följer samma manus, och de flesta stegen skrivs i förväg (nedan). Formuleringarna i den ordning manuset löper, tillsammans med vad Peek visar medan respektive rad är nyast:

| Meiteshun säger | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Det första steget: Meiteshuns upphämtning i Shenzhen. | "Received by carrier" |
| `item inbound in sorting center` | På ett sorteringscenter, med platsen `ShenZhen`. | "In transit" |
| `item outbound in sorting center` | Lämnar det sorteringscentret. | "In transit" |
| `Arriving at the terminal` | Vid en flygplatsterminal, med platsen `Hong Kong`. | "In transit" |
| `Leaving the terminal, the airline will take off` | Flyget avgår från Hongkong. | "In transit" |
| `Arriving at the destination country` | Landat i ditt land, visat med sin tvåbokstavskod (`US` för USA). | "In transit" |
| `Customs clearanceisin progress` | Importtull i ditt land. De saknade mellanslagen är Meiteshuns egna. | "At customs" |
| `Customs clearance completed` | Genom tullen och på väg igen. | "In transit" |
| `Arriving at the mail processing center` | Vid en bearbetningscentral i ditt land. | "In transit" |
| `Arrive at the sorting and distribution center` | Vid ett sorteringscenter nära dig, med din ort eller region. | "In transit" |
| `package is on the way` | Steget före leveransen. Det betyder inte att paketet är ute för leverans. | "In transit" |
| `Delivered` | Manusets sista steg (nedan). | "Delivered", om inte Peek håller tillbaka steget (nedan) |

För en order utan steg ännu skriver plattformen själv `货物电子信息已经收到`: "varornas elektroniska information har mottagits". Säljaren har skapat ordern, men ingen har skannat paketet; Peek visar raden på kinesiska under "Label created".

Platsen för ett steg står före ett kommatecken i början, och steg i ditt land lägger till din ort eller region och ditt postnummer efter texten. Varje tid följer Pekingtid, även för steg i ditt land: ett steg kl. 21:00 på Meiteshuns spårning är eftermiddag i London och morgon i New York.

**Steg skrivna i förväg.** Meiteshun driver sin spårning på en egen spårningssida hos Hualei (华磊), en speditörsplattform som även andra kinesiska speditörer som [Pengyou](carrier:pengyou) använder. Hos Meiteshun skrivs alla steg för en beställning när ordern skapas, vart och ett med den tidpunkt då det planeras ske, från upphämtning till `Delivered`. De är en prognos, inte skanningar av ditt paket: de visar var paketet planerades vara på ett visst datum. Spårningstjänster som kopierar Meiteshuns uppgifter visar samma steg.

## Vem levererar Meiteshun-paket

Meiteshuns steg i ditt land namnger inte företaget som levererar där. Tjänstenamnet i dess poster är `MTS全球小包`, MTS global small parcel. På Meiteshuns spårningssida kan ett nummer under `渠道转单号` (överföringsnummer), eller under `跟踪号码` (spårningsnummer) när det inte är ditt `AMTS`-nummer, tillhöra det levererande företaget: lägg till det i Peek som ett eget paket.

Peek hittade inga leveranstider från Meiteshun och inga regler för leveransförsök, utlämningsställen eller liggtid. Fråga säljaren vilket företag som levererar din beställning och be om dess nummer: det företagets spårning och regler är vad som gäller. Om du ombeds betala importavgifter, som inom EU numera inkluderar en hanteringsavgift på €2 per produkttyp oavsett paketets värde (gäller sedan 1 november 2026), se [paket som hålls i tullen](guide:customs) (på engelska).

## Meiteshun-paket kommer inte fram eller spårningen står stilla

**"Delivered", men inget kom.** Steget kan vara manusets prognos, inte en skanning. Meddela säljaren att paketet inte har kommit fram och be om det levererande företagets nummer. Mer i [levererat men inte mottaget](guide:delivered-not-received) (på engelska).

**Varje steg i tid, men inget paket.** Stegen skrevs när ordern skapades, så de visar planen, inte var paketet befinner sig. Gå efter butikens utlovade leveransintervall och fråga säljaren när det har passerat.

**Fast i Shenzhen i Peek.** Om Peek bara visar de första stegen i Shenzhen medan en spårningslänk från säljaren visar fler, skrevs stegen som saknas i Peeks skanningar i förväg eller är daterade efter Peeks kontroll (nedan). Ett steg skrivet i förväg räknas aldrig som en skanning: det ändrar ingen status eller förväntad dag och skickar ingen avisering. Tills paketet är levererat eller returnerat inleder Peek sin spårningshistorik med "Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." och listar de återhållna stegen under "Show them", nedtonade, vart och ett med "Predicted for" och sin dag så länge dagen inte har kommit, "Written in advance for" när den har passerat. Är ett av dem en leverans vars tid har kommit, och ingen skanning säger att paketet levererats eller returnerats, lägger Peek till under statusen: "Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Titta på Meiteshuns spårningssida efter företaget som levererar i ditt land och dess spårningsnummer; finns inget, fråga säljaren. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) (på engelska) och [spåra ett paket från Kina](guide:tracking-from-china) (på engelska).

**Inget hittades.** För ett nummer den inte känner till visar Meiteshuns spårning numret som referens med alla andra fält tomma. Peek tolkar det svaret som inte hittat: det visar "Waiting for Meiteshun Logistics", och två dagar senare "Check the tracking number". Kontrollera numret med säljaren.

**Försvunnet, skadat eller returnerat.** Säljaren bokade paketet hos Meiteshun, så be säljaren eller marknadsplatsen om återbetalning eller ett nytt paket. Se [försvunna paket](guide:lost-parcel) (på engelska) och [returnerat till avsändaren](guide:returned-to-sender) (på engelska).

## Meiteshun kontaktnummer och kundtjänst

För allt som rör din beställning, fråga säljaren först: det är säljaren som bokade paketet hos Meiteshun. Om säljaren inte svarar, kontakta marknadsplatsen. Om inget av dem hjälper anger 17TRACK:s sida om Meiteshun en e-postadress för företaget, `szmeiteshun@163.com`, dess webbplats `mtswl.com.cn` och ett kontor i distriktet Longgang i Shenzhen, men inget telefonnummer (enligt vad som lästes 10 november 2026): skriv med ditt `AMTS`-nummer och säljarens namn.

## Spåra ett Meiteshun-paket med Peek

[Peek](/) känner igen ett Meiteshun-nummer på dess form: `AMTS`, nio siffror och `FS`, som ingen annan transportör i katalogen använder. En länk till Meiteshuns spårning med `documentCode=` och numret eller säljarens referens kan också klistras in. För en 22-teckens referens som börjar med `N20` (datum, tid och sju siffror) frågar Peek Meiteshun direkt och väljer den när Meiteshun känner till den. Peek kan inte avgöra någon annan säljarreferens på formen: klistra in den ändå, eftersom Peek följer över 4 500 transportörer, tryck sedan på "Change" och välj Meiteshun Logistics (sökning på `美特顺` eller `MTSCN` hittar den också), eller använd "Change carrier" på ett paket du redan lagt till. Peek visar då även orderns `AMTS`-nummer. Peek tar dock bort bindestreck, både skrivna och i en länk, så slå upp en referens med bindestreck på Meiteshuns egen spårning.

Peek läser Meiteshuns egen spårning och visar statusen, varje skanning med sin plats och mottagarlandet. Skanningar visas som Meiteshun skriver dem: `Customs clearanceisin progress` räknas som tull och `package is on the way` som under transport, inte ute för leverans. Peek behåller din ort från stegen i ditt land och utelämnar postnumret. Skanningstider läses som Pekingtid och visas i din enhets tidszon. Peek utelämnar namn, adress, vikt, avgifter, signatur och leveransbevis som Meiteshuns post kan innehålla, och visar inget förväntat leveransdatum: Meiteshun anger inget.

Peek håller tillbaka varje steg som skrevs mer än tolv timmar före den tid det bär, samt varje steg daterat efter kontrolltillfället enligt Pekingtid. Det går efter de steg som behålls, inte efter postens sammanfattningsstatus. När en orders hela manus skrevs vid skapandet behåller Peek endast stegen daterade före det ögonblicket eller upp till sex timmar efter det, så det `Delivered` som skrevs då hålls tillbaka. När Peek måste läsa sidan `trackIndex.htm`, eftersom spårningens uppslag inte ger några steg för numret, håller det tillbaka varje `Delivered` där: den sidan visar inte när ett steg skrevs. En order vars samtliga steg hålls tillbaka har ingen spårningshistorik i Peek ännu och visar "Waiting for Meiteshun Logistics", utan begäran att kontrollera numret: Peek räknar steg skrivna i förväg som att Meiteshun har ordern, precis som för en försändelse som Meiteshun listar utan skanning ännu, och fortsätter fråga Meiteshuns spårning. Oavsett om Peek håller tillbaka vissa steg eller alla, lägger det också undan spårningstjänsters kopior av dessa steg.

Peek följer paketet i Meiteshuns spårning. Meiteshuns poster namnger aldrig transportören som levererar utomlands, så Peek gör ingen överlämning: lägg till det levererande företagets nummer från säljaren som ett eget paket.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till var 2:a minut den dag ett paket visar "Out for delivery" (från kl. 06.00 lokal tid eller, när transportören anger ett tidsfönster, en halvtimme innan det öppnar), så länge Meiteshuns egen spårning svarar — även om inget Meiteshun-steg Peek känner till ger den statusen. Annars kontrollerar det varje timme. Genom spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen under samma villkor. Efter två dagar utan nytt (eller 12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar det varje timme, vilket en order vars hela manus skrevs vid skapandet snart når, och var 6:e timme efter sju dagar utan nytt i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om varje skanning, endast viktiga steg eller "Delivery only", och kan inte kontakta Meiteshun eller säljaren åt dig.

## Frågor om Meiteshun-spårning

### Vad är Meiteshun Logistics (MTSCN / 美特顺)?

Det är `深圳市美特顺物流有限公司` (Shenzhen Meiteshun Logistics), en speditör i Shenzhen, Kina. Dess fraktsedelsnummer består av `AMTS`, nio siffror och `FS`, och dess poster visar tjänstenamnet `MTS全球小包`.

### Kommer ett AMTS…FS-spårningsnummer från China Post?

Nej. `AMTS`, nio siffror och `FS` är Meiteshuns format (åtta siffror betyder en saknad siffra). China Posts internationella nummer består av två bokstäver, nio siffror och `CN`.

### Varför säger Meiteshun "Delivered" när mitt paket inte har kommit fram?

Meiteshuns Hualei-spårning skriver en hel planerad tidslinje — inklusive leverans — när ordern skapas. Peek håller tillbaka dessa förutspådda steg så att de inte utlöser falska aviseringar; meddela säljaren att paketet inte har kommit fram och be om den lokala transportörens nummer.

### Vem levererar Meiteshun (MTSCN)-paket i mitt land?

Meiteshuns steg namnger aldrig det lokala leveransföretaget. Kontrollera Meiteshuns spårningssida under `渠道转单号` (överföringsnummer) eller `跟踪号码` efter ett andra spårningsnummer, eller fråga säljaren vilket företag som levererar lokalt och lägg till det numret i Peek.

### Hur kontaktar jag Meiteshun Logistics om ett försvunnet paket?

Börja med säljaren (eller marknadsplatsen), eftersom säljaren bokade försändelsen. Om inget av dem svarar anger 17TRACK `szmeiteshun@163.com` och webbplatsen `mtswl.com.cn` (kontor i Shenzhen Longgang, inget telefonnummer); ange ditt `AMTS`-nummer och säljarens namn.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-postadress, webbplats och kontor i Shenzhen listade för Meiteshun, inget telefonnummer
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 hanteringsavgift i EU från 1 november 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per typ av produkt såld på distans oavsett värde, räknat per deklarationsrad (en per produkttyp) precis som tullen på €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – företagsnamn, Hualei-plattform, AMTS-nummerform, spårningen och dess länkar, sökning på referens, manuset och dess formuleringar, platser och Pekingtid, steg skrivna i förväg, svaret för okänt nummer, plattformens kinesiska rad, tjänstenamn, inget leveransföretag i stegen, spårningssidans kolumner för överförings- och spårningsnummer, vad Peek visar, håller tillbaka och utelämnar
:::
