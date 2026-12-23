---
title: Huaya Express sporing: HYYT-numre og hvor de stopper
description: Spor en Huaya Express-pakke (华亚运通) fra Guangzhou: formatet HYYT…GZ, scanningernes betydning, hvorfor opdateringer stopper ved overdragelse og kontakt.
slug: huaya-express-spor-pakke
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) er en speditør i Guangzhou, der sender onlineordrer til udlandet fra Kina. Huaya offentliggør intet nummerformat; de fragtbreve Peek kender er `HYYT`, tolv cifre og `GZ`: indsæt dit i feltet ovenfor eller følg linket 物流跟踪 (logistiksporing) i topmenuen på hyytgz.com. Huayas sporing slutter ved `It has been handed over to the service provider.` eller efter nogle af den lokale transportørs scanninger (i USA til tider helt til `Delivered`), og navngiver aldrig den transportør eller dens nummer, undtagen på en linje via DHL i Tyskland og en linje til Mexico, hvor den kopierer DHL's og J&T Express' scanninger, samt på en svensk linje, der nævner Early Bird.

## Huaya Express-sporingsnummer: hvordan det ser ud

Huaya offentliggør intet nummerformat. Den opbygning Peek kender er HYYT, tolv cifre og GZ. Eksempelnumre, alle opdigtede:

| Nummer | Hvad det er |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, tolv cifre, GZ: formen på et Huaya Express-fragtbrev. |
| `HYYT00000000017GZ` | Elleve cifre: ét gik tabt under kopiering. Kopiér det igen fra sælgerens besked. |
| `RR482910576CN` | Et postsporingsnummer, der ender på CN: [China Post](carrier:china-post) sporer det, ikke Huaya. |

Peek læser nummeret med eller uden mellemrum, med store eller små bogstaver.

**Sådan får du nummeret.** Huaya arbejder for butikker: forsiden nævner Shopify-butikker, Vova, DHgate (敦煌) og Facebook-sælgere. Nummeret kommer derfor fra den butik, du bestilte hos; hvis du ikke har fået det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number). Huayas sporing tager også butikkens ordrereference, indtastet nøjagtigt som butikken skrev den, med bindestreger og det hele.

**Et sporingslink med en IP-adresse.** Huayas sporing ligger ikke på hyytgz.com men på en numerisk adresse over almindelig HTTP. Indsæt et link til den, med `trackIndex.htm`, `documentCode=` og dit nummer i, direkte i Peek. Linket 物流跟踪 i sidens bund åbner i stedet sporingstjenesten 17TRACK.

## Huaya Express-sporingsstatusser forklaret

Huayas sporing har en kinesisk og en engelsk version. De scanningslinjer Peek kender fra den er på engelsk, undtagen lagermodtagelsen og enkelte senere linjer om lufthavnen, flyet, tolden og overdragelsen, som kan komme på kinesisk, samt én linje fra Sverige på svensk. I den rækkefølge en pakke får dem:

| Huaya siger | Hvad det betyder for dig |
| --- | --- |
| `Shipping Label Created` | Etiketten hos den transportør, der skal levere i dit land, findes: kun ordredata, Huaya har ikke pakken endnu. |
| `Shipment not yet received or processed` | Også den leverende transportørs linje, videresendt før pakken når Huayas indleveringssted: den transportør har kun ordredata, og Huaya har heller ikke pakken endnu. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya har pakken på sit lager i Guangzhou: den første scanning i deres hænder. Den kinesiske linje siger, at den er ankommet til modtagestedet. |
| `Package departed from the warehouse` | Den har forladt det lager. |
| `Customs export clearance completed` | Det kinesiske fastland har frigivet den til eksport. Dit lands importkontrol kommer senere. |
| `Package handed over to airline` | Overdraget til flyselskabet til den internationale strækning. |
| `Shipment Announced` | Huaya har underrettet den transportør, der skal levere i dit land. Den transportør har ikke modtaget den endnu. |
| `Package in transit to destination country` | På vej til dit land. |
| `Package arrived at destination country` | Den er nået til dit land. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Dit lands told har sluppet den igennem; den lokale transportør skal stadig afhente den. |
| `It has been handed over to the service provider.` | Den lokale transportør har afhentet den. Huaya nævner hverken den transportør eller dens nummer, og de linjer Peek kender efter denne er en amerikansk transportørs scanninger: `Arrived at Origin Hub`, på dens første hub ved Chicagos O'Hare-lufthavn, dernæst `Departed Origin Hub`, `Arrived at Destination Hub` (hubben nærmest dig), `Departed Destination Hub`, `Arrived At Warehouse`, dens lager før leveringsruten, `Out for Delivery`, selve ruten ("Out for delivery" i Peek), og `Delivered`, i din by ("Delivered" i Peek). |
| `Din leverans ?r bokad med Early Bird.` | Svensk for "Din levering er booket hos Early Bird": i Sverige leverer [Early Bird](carrier:early-bird) pakken. Huayas sporing skriver `ä` i `är` som `?`. |

Huayas tider kommer uden tidszone: det er Beijing-tid, undtagen på de DHL-scanninger den kopierer og den amerikanske transportørs scanninger i en amerikansk by, som beholder den lokale tid, hvor pakken blev scannet, samt på de J&T Express-scanninger den kopierer på en linje til Mexico, der er på Mexico City-tid. Hvis sporingen ikke har noget for et nummer, gentager kolonnen 参考号 (reference) nummeret, og resten af rækken forbliver tom.

## Hvem leverer Huaya Express-pakker

Huayas sporingsoversigt nævner intet udbringningsfirma og intet andet nummer, bortset fra DHL i de DHL-scanninger den kopierer på en linje via Tyskland, J&T Express i de scanninger den kopierer på en linje til Mexico og Early Bird i den svenske linje. Hjemmesiden afklarer det heller ikke: dens sider til sælgere modsiger sig selv. Siden for Storbritannien-linjen ender med USPS, og siden for Australien-linjen får pakken fløjet til USA til USPS. Den transportør, der leverer din pakke, er den sælgeren nævner, så spørg sælgeren om den transportør og dens sporingsnummer. Importafgifter er dækket i [pakker tilbageholdt i tolden](guide:customs).

## Huaya Express-pakke kommer ikke frem eller sporing sidder fast

**Sidste linje `It has been handed over to the service provider.`** Huayas sporing tilføjer muligvis intet efter den: de senere linjer, der hidtil er set, er en amerikansk transportørs scanninger, fra `Arrived at Origin Hub` helt til `Delivered`. Pakken rejser nu under den lokale transportørs eget nummer: spørg sælgeren om transportøren og det nummer, og spor den der. Baggrund i [sporing af en pakke fra Kina](guide:tracking-from-china).

**Venter efter importtoldlinjen.** Tolden er færdig, og pakken venter på, at den lokale transportør henter den. Hvis der går flere dage uden overdragelseslinjen, så giv sælgeren besked. Se [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating).

**Intet resultat.** Peek opfatter Huayas svar på et ukendt nummer (ovenfor) som om Huaya viser forsendelsen uden scanning endnu: Peek bliver ved med at tjekke og viser "Waiting for Huaya Express", uden anmodning om at tjekke nummeret. Kontrollér derfor selv det, du indtastede, mod sælgerens besked: HYYT, tolv cifre, GZ. Hvis det er rigtigt, og Huaya stadig ikke har noget, så bed sælgeren bekræfte, at pakken blev booket hos Huaya.

**Forsinket, bortkommet eller returneret.** Huayas reklamationsbetingelser er skrevet til butikkerne, der booker hos dem, ikke til dig. Bed sælgeren om en ny pakke eller refusion, og hvis sælgeren holder op med at svare, åbn en tvist på markedspladsen, hvor du købte. Se [bortkomne pakker](guide:lost-parcel), [returneret til afsender](guide:returned-to-sender) og [leveret men ikke modtaget](guide:delivered-not-received).

## Huaya Express kontaktnummer og kundeservice

Hvad hyytgz.com oplyser, alt sammen på kinesisk:

- **Telefon**: 18039073131, som siden kalder virksomhedens kundeservicelinje (公司服务热线), 19927659392 og på kontaktsiden 15659593733 (også på WeChat). Det er kinesiske mobilnumre: tilføj +86, når du ringer uden for det kinesiske fastland. Ingen åbningstider eller sprog er angivet.
- **E-mail**: 2065332407@qq.com, en QQ Mail-adresse mærket som firmaets e-mail (公司邮箱).
- **Formular**: siden 投诉建议 (klager og forslag) beder om dit navn, mobilnummer, din e-mailadresse og besked.
- **Placering**: Baiyun-distriktet i Guangzhou (广州市白云区), som oplyst i sidefoden på siderne.

Siderne 关于我们 (om os) og 服务网点 (afdelinger) rummer intet andet end en overskrift, og ingen side er skrevet til modtagere. Start hos butikken med alt, der angår din ordre.

## Spor en Huaya Express-pakke med Peek

Indsæt et HYYT…GZ-nummer, eller et link til Huayas sporing med det efter `documentCode=`, så registrerer [Peek](/) det straks under Huaya Express: i Peeks katalog tilhører den opbygning udelukkende Huaya. En butiks ordrereference ser ikke ud på nogen særlig måde, men Peek følger over 5.500 transportører: indtast referencen og vælg derefter Huaya Express under "Change" (华亚运通 eller GZHY finder den også). For en pakke, du allerede har tilføjet, bruger du "Change carrier". Peek viser da også det nummer, Huaya sporer ordren under. Peek fjerner dog bindestreger, så slå en reference med bindestreger op på Huayas egen sporing.

Peek henter sine opdateringer fra Huayas egen sporing: hver linje med Huayas egne ord og stedet, når den har et, plus destinationslandet. Etiketlinjen og `Shipment not yet received or processed` vises som "Label created", lagerscanningen som "Received by carrier", de senere linjer ovenfor som "In transit", og den amerikanske transportørs `Out for Delivery` og `Delivered` som "Out for delivery" og "Delivered". Tider omregnes fra Beijing-tid til din enheds tidszone (DHL's kopierede scanninger og den amerikanske transportørs scanninger i en amerikansk by fra tiden, hvor pakken blev scannet, J&T Express' kopierede scanninger fra Mexico City-tid); på peektracker.com og i iPhone- og Android-appene slutter historikken med "Times are in your time zone:" og dens navn. Hvis Huayas sporing viser en linje, hvis tid endnu ikke er nået i Beijing, udelader Peek den af scanningerne indtil da. Peek tilbageholder også en linje, som oversigten viser blev skrevet mere end tolv timer før den tid, den bærer, eller mere end seks timer før den i samme sekund som en sådan linje: en forudsigelse, ikke en scanning. Historikken indledes da med "Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." indtil pakken er leveret eller returneret, og "Show them" viser disse linjer nedtonet, hver med "Predicted for" og dens dag, mens dagen ligger forude, og "Written in advance for", når den er passeret; de tæller aldrig som en scanning, ændrer ikke status og sender ingen besked. Er en af dem en levering, hvis tid er kommet, og siger ingen scanning, at pakken er leveret eller returneret, tilføjer Peek under status: "Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express." Huaya giver ingen leveringsdato, så Peek viser ingen.

Huayas oversigt giver ikke Peek noget leverende firma eller nummer at følge, så Peek bliver hos Huayas sporing, hvis historik slutter ved overdragelseslinjen eller med en amerikansk transportørs scanninger efter den, til tider helt til leveringen; kun på en linje via DHL i Tyskland eller en linje til Mexico fortsætter den med de DHL- eller J&T Express-scanninger, Huaya kopierer. For at følge resten tilføjer du den lokale transportørs nummer fra sælgeren som en anden pakke.

Peek tæller begge toldlinjer som i transit, da de melder frigivelse og ikke tilbageholdelse, men den kinesiske `航班落地，清关中` (landet, fortoldning i gang) som "At customs". Af Huayas egne linjer giver "Important steps" (levering, afhentning, told, mislykkede forsøg og returneringer) altså kun besked om den ene, og "Delivery only" forbliver stille. DHL's og J&T Express' kopierede scanninger samt den amerikanske transportørs giver besked som enhver anden transportør: leveringsruten og leveringen også under "Delivery only".

## Spørgsmål om Huaya Express-sporing

### Hvad er Huaya Express (华亚运通)?

Det er 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), en speditør i Guangzhou, der sender for Shopify-butikker, Vova, DHgate og Facebook-sælgere. Dens hjemmeside siger, at den hovedsageligt bruger China Post, sine egne toldinkluderede linjer til USA og Europa, linjer til følsomme varer og de fire store ekspresfirmaer.

### Hvordan ser et sporingsnummer fra Huaya Express ud?

Huaya offentliggør intet nummerformat; de fragtbreve Peek kender har 18 tegn: `HYYT`, tolv cifre og `GZ`. Indsæt det i feltet ovenfor i Peek (som straks genkender Huaya Express) eller åbn Huayas sporing via topmenuens 物流跟踪-link på hyytgz.com.

### Hvorfor er min Huaya-sporing stoppet ved "It has been handed over to the service provider."?

Huayas del slutter, når en lokal transportør i dit land afhenter pakken efter importtolden. Huaya nævner hverken den transportør eller dens nummer, selv når den videregiver en amerikansk transportørs scanninger (til tider helt til `Delivered`); kun en linje via DHL i Tyskland og en linje til Mexico, hvis DHL- og J&T Express-scanninger den kopierer, samt en svensk linje, der nævner Early Bird, fortæller hvem der leverer. Spørg sælgeren om transportøren og dens nummer.

### Hvem kontakter jeg om en bortkommet eller forsinket Huaya Express-pakke?

Kontakt den butik eller markedsplads, du købte fra: Huayas reklamationsbetingelser er skrevet til afsendere, og hyytgz.com oplyser kun kinesiske mobilnumre (`18039073131`, `19927659392`, `15659593733`), en QQ Mail-adresse (`2065332407@qq.com`) og en klageformular, alt sammen på kinesisk, og ingen side er skrevet til modtagere.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (forside)](http://hyytgz.com/) – firmanavn og logo, butikker den betjener, hovedtjenester, 物流跟踪-links (sporing på kinesisk og engelsk, 17TRACK), hotline, firma-e-mail, Baiyun-adresse
- [Huaya Express: 欧洲双清包税小包 (Europa- og Storbritannien-linjer)](http://hyytgz.com/ywfw.php?id=21) – Storbritannien-linjer med amerikansk tekst, der ender med USPS; reklamationsbetingelser for afsendere
- [Huaya Express: 澳大利亚专线小包 (Australien-linje)](http://hyytgz.com/ywfw.php?id=27) – Australien-linje fløjet til USA til USPS; reklamationsbetingelser for afsendere
- [Huaya Express: 投诉建议 (klager og forslag)](http://hyytgz.com/message.php) – formularens felter
- [Huaya Express: 关于我们 (om os)](http://hyytgz.com/about.php) – intet indhold
- [Huaya Express: 服务网点 (afdelinger)](http://hyytgz.com/outlets.php) – intet indhold
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – engelsk firmanavn, sporingsadresse og links, HYYT-form, scanningstekster og betydninger (den amerikanske transportørs helt til `Delivered`, den leverende transportørs linje før indleveringsstedet), Beijing-ur (lokalt ur for DHL's kopierede scanninger og den amerikanske transportørs scanninger i en amerikansk by, Mexico City-tid for J&T Express' kopierede scanninger), linjer dateret efter et tjek, svar ved ukendt nummer, søgning på reference, ingen leverende transportør nævnt, hvad Peek viser
:::
