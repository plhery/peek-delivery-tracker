---
title: Huaya Express sporing: HYYT-numre og hvor de stopper
description: Spor en Huaya Express-pakke (华亚运通) fra Guangzhou: HYYT…GZ-format, statusforklaringer, hvorfor sporingen stopper ved overlevering og hvem du kontakter.
slug: huaya-express-sporing
published: 2026-11-29
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) er en speditør i Guangzhou som sender nettbestillinger fra Kina til utlandet. Huaya oppgir ikke noe nummerformat; fraktbrevene Peek kjenner til er `HYYT`, tolv sifre og `GZ`: lim inn ditt i feltet over, eller følg lenken 物流跟踪 (logistikksporing) i toppmenyen på hyytgz.com. Huayas sporing stopper ved `It has been handed over to the service provider.` eller etter noen av den lokale transportørens skanninger (i USA til tider helt til `Delivered`), og den oppgir aldri navnet på den transportøren eller nummeret dens, bortsett fra på en linje via DHL i Tyskland og en linje til Mexico, der den kopierer skanningene fra DHL og J&T Express, samt på en svensk linje som nevner Early Bird.

## Sporingsnummer for Huaya Express: slik ser det ut

Huaya publiserer ikke noe nummerformat. Oppsettet Peek kjenner er HYYT, tolv sifre og GZ. Eksempelnumre, alle oppdiktede:

| Nummer | Hva det er |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, tolv sifre, GZ: formatet på et Huaya Express-fraktbrev. |
| `HYYT00000000017GZ` | Elleve sifre: ett siffer mangler etter kopiering. Kopier det på nytt fra meldingen fra selgeren. |
| `RR482910576CN` | Et internasjonalt sendingsnummer som slutter på CN: [China Post](carrier:china-post) sporer det, ikke Huaya. |

Peek leser nummeret med eller uten mellomrom, med store eller små bokstaver.

**Hvor du finner nummeret.** Huaya jobber for nettbutikker: forsiden nevner Shopify-butikker, Vova, DHgate (敦煌) og Facebook-selgere. Nummeret kommer derfor fra butikken du bestilte fra; hvis det ikke har kommet, se [hvordan du finner sporingsnummeret](guide:find-tracking-number) (på engelsk). Huayas sporer godtar også butikkens ordrereferanse, skrevet nøyaktig slik butikken skrev den, med bindestreker og alt.

**En sporingslenke med IP-adresse.** Huayas sporer ligger ikke på hyytgz.com, men på en talladresse over vanlig HTTP. Lim inn en lenke dit, med `trackIndex.htm`, `documentCode=` og nummeret ditt, rett i Peek. Lenken 物流跟踪 i bunnteksten på nettstedet åpner i stedet 17TRACK, en separat sporingstjeneste.

## Statuser hos Huaya Express forklart

Huayas sporer har en kinesisk og en engelsk versjon. Skanningene Peek kjenner derfra er på engelsk, bortsett fra mottaket på lageret og enkelte senere linjer om flyplassen, flyet, tollen og overleveringen, som kan komme på kinesisk, samt én linje fra Sverige på svensk. I rekkefølgen en pakke får dem:

| Huaya sier | Hva det betyr for deg |
| --- | --- |
| `Shipping Label Created` | Etiketten til transportøren som skal levere i landet ditt er opprettet: bare ordredata, Huaya har ikke pakken ennå. |
| `Shipment not yet received or processed` | Også den leverende transportørens linje, videresendt før pakken når Huayas mottakspunkt: den transportøren har bare ordredataene, og Huaya har heller ikke pakken ennå. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya har pakken på lageret sitt i Guangzhou: første skanning i deres hender. Den kinesiske linjen betyr at den ankom mottakspunktet. |
| `Package departed from the warehouse` | Den har forlatt det lageret. |
| `Customs export clearance completed` | Fastlands-Kina har klarert den for eksport. Importkontrollen i ditt land kommer senere. |
| `Package handed over to airline` | Overlevert til flyselskapet for den internasjonale etappen. |
| `Shipment Announced` | Huaya har varslet transportøren som skal levere i landet ditt. Den transportøren har ikke mottatt pakken ennå. |
| `Package in transit to destination country` | På vei til landet ditt. |
| `Package arrived at destination country` | Den har nådd landet ditt. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Tollen i landet ditt har sluppet den gjennom; den lokale transportøren må fortsatt hente den. |
| `It has been handed over to the service provider.` | Den lokale transportøren har hentet den. Huaya oppgir verken navn eller nummer på den transportøren, og linjene Peek kjenner etter denne er skanninger fra en amerikansk transportør: `Arrived at Origin Hub`, på første knutepunkt ved Chicagos O'Hare-flyplass, deretter `Departed Origin Hub`, `Arrived at Destination Hub` (knutepunktet nærmest deg), `Departed Destination Hub`, `Arrived At Warehouse`, lageret før leveringsrunden, `Out for Delivery`, selve leveringsrunden («Out for delivery» i Peek), og `Delivered`, på stedet ditt («Delivered» i Peek). |
| `Din leverans ?r bokad med Early Bird.` | Svensk for «Din leveranse er bestilt med Early Bird»: i Sverige leverer [Early Bird](carrier:early-bird) pakken. Huayas sporer skriver `ä` i `är` som `?`. |

Huayas tidspunkter kommer uten tidssone: de er i Beijing-tid, bortsett fra DHL-skanningene den kopierer og den amerikanske transportørens skanninger i en amerikansk by, som beholder tiden på stedet der pakken ble skannet, samt J&T Express-skanningene den kopierer på en linje til Mexico, som bruker Mexico by-tid. Hvis sporeren ikke har noe for et nummer, gjentar kolonnen 参考号 (referanse) nummeret og resten av raden forblir tom.

## Hvem som leverer Huaya Express-pakker

Huayas sporingspost oppgir ingen leverende transportør og ikke noe annet nummer, bortsett fra DHL i DHL-skanningene som kopieres på en linje via Tyskland, J&T Express i skanningene som kopieres på en linje til Mexico, og Early Bird på den svenske linjen. Nettstedet avklarer det heller ikke: sidene for selgere motsier hverandre. Siden for Storbritannia-linjen ender med USPS, og siden for Australia-linjen lar pakken flys til USA for USPS. Transportøren som leverer pakken din er den selgeren oppgir, så spør selgeren om transportøren og sporingsnummeret dens. Importavgifter dekkes i [pakker holdt tilbake i tollen](guide:customs) (på engelsk).

## Huaya Express-pakke som ikke kommer eller sporing som står stille

**Siste linje `It has been handed over to the service provider.`** Huayas sporer legger kanskje ikke til noe etter dette: de senere linjene som er sett så langt er en amerikansk transportørs skanninger, fra `Arrived at Origin Hub` helt til `Delivered`. Pakken reiser nå under den lokale transportørens eget nummer: spør selgeren om transportøren og det nummeret, og spor den der. Bakgrunn i [sporing av pakke fra Kina](guide:tracking-from-china) (på engelsk).

**Venter etter importtoll-linjen.** Tollen er ferdig og pakken venter på at den lokale transportøren skal hente den. Hvis det går flere dager uten overleveringslinjen, gi beskjed til selgeren. Se [hvorfor sporingen slutter å oppdatere](guide:tracking-not-updating) (på engelsk).

**Ingen treff.** Peek tolker Huayas svar på et ukjent nummer (over) som at Huaya har registrert forsendelsen uten skanning ennå: Peek fortsetter å sjekke og viser «Waiting for Huaya Express», uten å be deg sjekke nummeret. Kontroller derfor selv det du skrev mot selgerens melding: HYYT, tolv sifre, GZ. Hvis det stemmer og Huaya fortsatt ikke har noe, be selgeren bekrefte at pakken faktisk ble bestilt hos Huaya.

**Forsinket, tapt eller returnert.** Huayas reklamasjonsvilkår er skrevet for butikkene som bestiller hos dem, ikke for deg. Be selgeren om en ny pakke eller refusjon, og hvis selgeren slutter å svare, åpne en tvist på markedsplassen der du handlet. Se [tapte pakker](guide:lost-parcel), [returnert til avsender](guide:returned-to-sender) og [levert, men ikke mottatt](guide:delivered-not-received) (på engelsk).

## Kontaktnummer og kundeservice for Huaya Express

Det hyytgz.com oppgir, alt på kinesisk:

- **Telefon**: 18039073131, som nettstedet kaller selskapets servicelinje (公司服务热线), 19927659392 og på kontaktsiden 15659593733 (også på WeChat). Det er kinesiske mobilnumre: legg til +86 når du ringer fra land utenfor Fastlands-Kina. Ingen åpningstider eller språk oppgis.
- **E-post**: 2065332407@qq.com, en QQ Mail-adresse merket som selskapets e-post (公司邮箱).
- **Skjema**: siden 投诉建议 (klager og forslag) ber om navn, mobilnummer, e-postadresse og melding.
- **Beliggenhet**: Baiyun-distriktet i Guangzhou (广州市白云区), slik bunnteksten på sidene oppgir det.

Sidene 关于我们 (om oss) og 服务网点 (avdelinger) inneholder bare en tittel, og ingen side er skrevet for mottakere. Begynn hos butikken for alt som gjelder bestillingen din.

## Spor en Huaya Express-pakke med Peek

Lim inn et HYYT…GZ-nummer, eller en lenke til Huayas sporer med nummeret etter `documentCode=`, så registrerer [Peek](/) den under Huaya Express med en gang: i Peeks katalog tilhører det formatet bare Huaya. En butikks ordrereferanse ser ikke ut som noe spesielt format, men Peek følger mer enn 5 500 transportører: skriv inn referansen og velg deretter Huaya Express under «Change» (华亚运通 eller GZHY finner den også). For en pakke du allerede har lagt til, bruk «Change carrier». Peek viser da også nummeret Huaya sporer ordren under. Peek fjerner imidlertid bindestreker, så slå opp en referanse med bindestreker direkte på Huayas egen sporer.

Peek henter oppdateringene fra Huayas egen sporer: hver linje med Huayas egne ord og stedet når det finnes, pluss mottakerlandet. Etikettlinjen og `Shipment not yet received or processed` vises som «Label created», lagerskanningen som «Received by carrier», de senere linjene over som «In transit», og den amerikanske transportørens `Out for Delivery` og `Delivered` som «Out for delivery» og «Delivered». Tidspunkter konverteres fra Beijing-tid til enhetens tidssone (DHLs kopierte skanninger og den amerikanske transportørens skanninger i en amerikansk by fra tiden der pakken ble skannet, J&T Express' kopierte skanninger fra Mexico by-tid); på peektracker.com og i iPhone- og Android-appene avsluttes historikken med «Times are in your time zone:» og navnet på den. Hvis Huayas sporer viser en linje der klokkeslettet ikke er kommet ennå i Beijing, holder Peek den ute av skanningene til da. Peek holder også tilbake en linje som posten viser ble skrevet mer enn tolv timer før tiden den bærer, eller mer enn seks timer før i samme sekund som en slik linje: et anslag, ikke en skanning. Historikken åpner da med «Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.» til pakken er levert eller returnert, og «Show them» lister disse linjene i grått, hver med «Predicted for» og dagen så lenge den ikke er kommet ennå, «Written in advance for» når den er passert; de teller aldri som skanning, endrer ikke status og sender ikke varsel. Er en av linjene en levering der tiden er inne, og ingen skanning sier at pakken er levert eller returnert, legger Peek til under statusen: «Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.» Huaya oppgir ingen leveringsdato, så Peek viser ingen.

Huayas post gir ikke Peek noen leverende transportør eller noe nummer å følge videre, så Peek blir hos Huayas sporer, der historikken stopper ved overleveringslinjen eller med en amerikansk transportørs skanninger etter den, til tider helt til levering; bare på en linje via DHL i Tyskland eller en linje til Mexico går den videre med DHL- eller J&T Express-skanningene som Huaya kopierer. For å følge resten legger du til den lokale transportørens nummer fra selgeren som en egen pakke.

Peek regner begge toll-linjene som underveis, siden de melder klarering og ikke tilbakeholdelse, men den kinesiske `航班落地，清关中` (landet, fortolling pågår) som «At customs». Av Huayas egne linjer varsler «Important steps» (levering, henting, toll, mislykkede forsøk og retur) derfor bare om den ene, og «Delivery only» forblir stille. DHLs og J&T Express' kopierte skanninger og den amerikanske transportørens varsler som enhver annen transportør: leveringsrunden og leveringen også under «Delivery only».

## Spørsmål om sporing av Huaya Express

### Hva er Huaya Express (华亚运通)?

Det er 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), en speditør i Guangzhou som sender for Shopify-butikker, Vova, DHgate og Facebook-selgere. Nettstedet sier at de hovedsakelig bruker China Post, egne tollinkluderte linjer til USA og Europa, linjer for sensitive varer og de fire store ekspresselskapene.

### Hvordan ser et sporingsnummer fra Huaya Express ut?

Huaya oppgir ikke noe nummerformat; fraktbrevene Peek kjenner har 18 tegn: `HYYT`, tolv sifre og `GZ`. Lim det inn i feltet over i Peek (som gjenkjenner Huaya Express med en gang) eller åpne Huayas sporer via 物流跟踪-lenken i toppmenyen på hyytgz.com.

### Hvorfor har sporingen fra Huaya stoppet på «It has been handed over to the service provider.»?

Huayas etappe slutter når en lokal transportør i landet ditt henter pakken etter importfortolling. Huaya oppgir verken den transportøren eller nummeret dens, selv når den videresender en amerikansk transportørs skanninger (til tider frem til `Delivered`); bare en linje via DHL i Tyskland og en linje til Mexico, der den kopierer DHL- og J&T Express-skanninger, samt en svensk linje som nevner Early Bird, viser hvem som leverer. Spør selgeren om transportøren og nummeret dens.

### Hvem kontakter jeg om en manglende eller forsinket Huaya Express-pakke?

Kontakt butikken eller markedsplassen du kjøpte fra: Huayas reklamasjonsvilkår er skrevet for avsendere, og hyytgz.com oppgir bare kinesiske mobilnumre (`18039073131`, `19927659392`, `15659593733`), en QQ Mail-adresse (`2065332407@qq.com`) og et klageskjema, alt på kinesisk, og ingen side skrevet for mottakere.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (home)](http://hyytgz.com/) – selskapsnavn og logo, butikker den betjener, hovedtjenester, 物流跟踪-lenkene (sporer på kinesisk og engelsk, 17TRACK), telefonlinje, firmaets e-post, adresse i Baiyun
- [Huaya Express: 欧洲双清包税小包 (Europe and UK lines)](http://hyytgz.com/ywfw.php?id=21) – britiske linjer med USA-tekst som ender hos USPS; reklamasjonsvilkår for avsendere
- [Huaya Express: 澳大利亚专线小包 (Australia line)](http://hyytgz.com/ywfw.php?id=27) – Australia-linje fløyet til USA for USPS; reklamasjonsvilkår for avsendere
- [Huaya Express: 投诉建议 (complaints and suggestions)](http://hyytgz.com/message.php) – feltene i skjemaet
- [Huaya Express: 关于我们 (about us)](http://hyytgz.com/about.php) – intet innhold
- [Huaya Express: 服务网点 (branches)](http://hyytgz.com/outlets.php) – intet innhold
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – engelsk selskapsnavn, sporingsadresse og lenker, HYYT-format, skannetekster og betydninger (den amerikanske transportørens frem til `Delivered`, den leverende transportørens linje før mottakspunktet), Beijing-klokke (lokal klokke for DHLs kopierte skanninger og den amerikanske transportørens skanninger i en amerikansk by, Mexico by-tid for J&T Express' kopierte skanninger), linjer datert etter en sjekk, svar på ukjent nummer, søk etter referanse, ingen leverende transportør oppgitt, hva Peek viser
:::
