---
title: J&T Express Germany sporing: JTDE-numre og statusser
description: Spor en J&T Express-pakke i Tyskland: hvordan et JTDE-nummer ser ud, hvad hver sporingslinje betyder og hvad du gør ved forsinket eller bortkommet pakke.
slug: jt-express-germany-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) er det tyske netværk i pakkekoncernen J&T Express: det leverer pakker i Tyskland. Hvis en butik sendte din ordre med J&T, begynder sporingsnummeret med `JTDE`: indsæt det i feltet ovenfor eller slå det op på [J&T's egen sporing på jtexpress.de](https://www.jtexpress.de/tracking). Butikken, der sendte din ordre, har nummeret i sin forsendelsesmail eller på din ordreside.

## J&T Express Germany sporingsnummer: sådan ser det ud

J&T's FAQ siger, at sporingsnumrene starter med JTDE. Peek kender kun én form for dem: `JTDE` efterfulgt af 12 cifre, 16 tegn i alt. Med opdigtede cifre:

| Nummer (opdigtet) | Hvad det er |
| --- | --- |
| `JTDE000000000005` | `JTDE` og 12 cifre: en J&T Express Germany-pakke. Peek angiver straks J&T Express Germany. |
| `JTDE00000000000` | Et ciffer for kort: ikke J&T Express Germanys format, og Peek genkender ingen transportør. Tjek om der mangler et ciffer. |

Hvis et nummer har et ciffer for lidt eller for meget efter `JTDE` og ingen transportør svarer på det, oplyser pakkens side på peektracker.com det ("This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped." eller "… but has one character too many, so it may be mistyped.") og beder dig sammenligne det med din forsendelsesbesked.

**Hvor du finder det.** J&T siger, at afsenderen giver det til dig, og at det står på butikkens ordreside, i ordrebekræftelsen, i en forsendelsesmail eller sms, i e-mails der varsler eller bekræfter leveringen samt på pakkens label. Kan du ikke finde det, henviser J&T dig til afsenderen eller shoppingplatformens kundeservice. Se også [sådan finder du et sporingsnummer](guide:find-tracking-number).

J&T's sporing tager op til 10 numre i én søgning, adskilt med mellemrum eller kommaer.

**Numre der ligner hinanden.** J&T's netværk i andre lande har deres egne sporingssider og numre: `JTUK` og 12 cifre er [J&T Express UK](carrier:j-and-t-uk), `JTAU` og 12 cifre [J&T Express Australia](carrier:j-and-t-au), `JTE` og 12 cifre [J&T Express Middle East](carrier:j-and-t-middle-east), og `JT` med 13 cifre bruges af J&T i Sydøstasien og Kina ([J&T Express China](carrier:j-and-t-cn)). Kun `JTDE` hører til det tyske netværk. Hvis J&T's sporing svarer `Keine Abfrageergebnisse` (`No tracking records yet` på engelsk), eller Peek bliver ved med at vise "Waiting for J&T Express Germany", sammenlign nummeret med butikkens e-mail eller spørg butikken.

## J&T Express Germany sporingsstatusser forklaret

J&T's sporing giver hver skanning som et tidspunkt og én sætning, uden sted. Den åbner på tysk; skift siden til engelsk eller kinesisk i sprogmenuen, så genindlæses skanningerne på det sprog. Peek beder om sætningerne på engelsk, så disse er dem, Peek viser i den rækkefølge en pakke møder dem:

| J&T's status | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T har afhentet pakken hos afsenderen. | "Received by carrier" |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Den har nået et J&T-sorteringscenter. | "In transit" |
| `The shipment is dispatched from the transit center to the next destination` | Den har forladt centret mod næste stop. | "In transit" |
| `Your package has been loaded and is on its way to you` | Den ligger i varevognen: ude til levering. | "Out for delivery" |
| `Delivery failed because the address could not be found` | Chaufføren kunne ikke finde din adresse. | "Delivery attempted" |
| `Delivery failed, customer refused to accept` | Modtageren nægtede at modtage pakken. | "Delivery attempted" |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Chaufføren afleverede pakken på et udleveringssted: J&T sender dig detaljerne på e-mail til afhentning. | "Ready for pickup" |
| `Your package has been successfully delivered.` | Leveret. J&T tilføjer hvordan (se nedenfor). | "Delivered" |
| `Returns have begun` | Efter en mislykket levering er pakken på vej tilbage til afsenderen. | "Returned to sender" |
| `The shipment has been returned` | Returen er gennemført. | "Returned to sender" |

En sætning uden for denne tabel følger de regler, Peek bruger for alle transportører; en sætning Peek ikke genkender vises som J&T skrev den og tæller som "In transit", medmindre pakken allerede er ude til levering eller længere fremme: så bliver statussen stående.

Læsselinjen kan optræde flere gange: J&T skriver den én gang pr. leveringsrute. Leveringslinjen fortsætter med leveringstypen i 【】-parenteser og slutter med en kundeservicelinje. Peek udelader den linje og beholder kun typen, uden parenteser, når den er en af disse seks:

- `Left with neighbor`: hos en nabo;
- `Front Door Porch`: ved hoveddøren;
- `Front Desk Reception`: i en reception;
- `Garden Yard`: i haven eller gården;
- `Mailbox`: i postkassen;
- `Garage`: i garagen.

En pakke afleveret hos en nabo lyder derfor `Your package has been successfully delivered. The delivery type is Left with neighbor.` i Peek.

**Hvilken nabo?** På J&T's sporing bærer skanningen `Zustelldetails anzeigen` (`Click to view delivery details` på den engelske side). Klik på den og indtast leveringsadressens postnummer for at se naboens navn og husnummer; efter fem forkerte postnumre skal du vente, før du kan prøve igen. Peek spørger kun med nummeret og viser kun, at pakken blev afleveret hos en nabo: intet navn og ingen adresse. Det udelader ethvert navn eller telefonnummer i en J&T-linje.

## J&T Express Germany levering: naboer, sikre steder og billeder

I de historikker, Peeks kode indeholder, læsser J&T's kurér pakken på en leveringsrute og leverer den, afleverer den på et udleveringssted eller melder hvorfor leveringen mislykkedes. Peeks kode viser ingen overdragelse til anden transportør: J&T's sporing følger pakken indtil levering. Chaufføren ved din dør arbejder måske for en af J&T's franchisepartnere: på J&T's website står, at de søger partnere over hele Tyskland, hvis teams leverer pakker.

**Ude til levering.** `Your package has been loaded and is on its way to you` betyder, at pakken er på en leveringsrute. I disse historikker kommer den timer før leveringen samme morgen. J&T's sporing giver intet leveringsvindue eller forventet dag, så Peek kan heller ikke vise noget.

**Leveringspræferencer.** Leveringsvarslingen på e-mail for din pakke har et link til [J&T's side med leveringspræferencer](https://www.jtexpress.de/delivery-preference). Bekræft dit postnummer, og vælg derefter en af de metoder, J&T tilbyder: kvitteret af dig, af en nabo (du opgiver navn og om vedkommende bor ved siden af eller på din etage) eller i en reception, eller stillet uden kvittering ved hoveddøren, i haven, i postkassen eller i garagen. J&T siger, at chaufføren følger dit valg, hvilket undgår genleveringer og fejlleveringer, og at det du indtaster kun bruges til den levering. Vælger du et sted uden kvittering, advarer siden om, at tabsrisikoen er din, så snart pakken er lagt der. Tillader pakkens status ikke længere et valg, oplyser siden det.

**Leveringsbillede.** J&T's privatlivsmeddelelse for leveringsbevis siger, at chaufføren fotograferer pakken ved overdragelse til dig eller på et aftalt sted, så kun pakken og den nødvendige del af stedet er i rammen; enhver der tilfældigt kommer med sløres automatisk. J&T sletter som regel billedet seks måneder efter levering, kan gemme det indtil en klage rejst i det tidsrum er afsluttet og kan vise det til afsenderen for at løse en klage.

**Afvist eller ikke fundet.** Efter `Delivery failed, customer refused to accept` læssede kuréren pakken på en ny rute næste morgen i de historikker, Peeks kode har. Efter `Delivery failed because the address could not be found` bør du tjekke adressen på din ordre. Mangler der noget, som et lejlighedsnummer eller navnet på dørklokken, giv butikken besked straks: den bookede leveringen med den adresse du opgav. J&T's FAQ siger også at kontakte afsenderen eller shoppingplatformen straks: når en pakke først er sendt, afhænger muligheden for adresseændring af hvor den befinder sig og afsenderens regler. `Returns have begun` kan følge efter en mislykket levering. Se [hvordan du ændrer leveringsadresse](guide:change-delivery-address) og [mislykkede leveringer](guide:missed-delivery).

**Forsøg og afhentning.** J&T's website opgiver intet antal leveringsforsøg, ingen opbevaringstid og ingen leveringstider, og lister ingen pakkeshops, pakkebokse eller depoter, hvor du kan hente en pakke. Én J&T Express Germany-linje, som Peeks kode kender, siger dog, at pakken blev afleveret på et udleveringssted med detaljerne i en e-mail fra J&T. Spørg butikken eller tjek dine leveringsbeskeder.

## J&T Express-pakke forsinket, bortkommet eller returneret

Butikken valgte J&T, så ved en onlineordre er butikken din første kontakt. Efter tysk ret bærer sælgeren risikoen for tab eller skade under transport ved et forbrugerkøb hos en erhvervsdrivende, medmindre du selv hyrede transportøren, uden at sælgeren på forhånd havde udpeget den.

**Ingen bevægelse.** J&T offentliggør ingen leveringstider for modtagere. En pakke med "Received by carrier" eller "In transit" uden ny linje i fire dage får en markering i Peek med dagen for den seneste linje ("No tracking update since Mon 12 Oct") og et link "Get help from J&T Express Germany". Sker der stadig intet, spørg butikken eller ring til J&T's hotline med dit nummer. Mere om [sporing der ikke opdaterer](guide:tracking-not-updating).

**Ingen sporing endnu.** Et nummer, som J&T's sporing endnu ikke kender, vises som "Waiting for J&T Express Germany". Butikker opretter ofte nummeret, før de overdrager pakken. Hvis J&T to dage senere stadig ikke kender nummeret og intet andet har svaret på det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. Tjek nummeret med butikken og spørg, om pakken virkelig er sendt.

**Leveret men ikke modtaget.** Læs leveringslinjen i Peek: nævner den et sted som `Mailbox` eller `Garage`, se der; står der `Left with neighbor`, spørg dine naboer eller slå naboen op på J&T's sporing (se ovenfor). J&T's FAQ beder dig også tjekke, om familie, naboer eller ejendomspersonale har taget imod pakken. Stadig væk? Meld det til J&T's hotline, og bed butikken om refusion eller en ny pakke med dit sporingsnummer. Se også [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet, beskadiget eller returneret.** Bed butikken om refusion eller erstatning med dit sporingsnummer. J&T's FAQ giver ingen reklamationsformular, frist eller erstatning til modtagere; tysk ret fastsætter fristerne. Efter § 438 i Handelsgesetzbuch (HGB) anmeldes synlige skader senest ved levering (det rækker at sige det til chaufføren), og skjulte skader inden syv dage efter levering i tekstform, fx via e-mail til J&T; afsendelse i tide er nok til at overholde fristen. Kan du ikke nå til enighed med J&T om en bortkommet eller beskadiget pakke, kan du indbringe sagen for Bundesnetzagenturs postale mæglingsnævn (Schlichtungsstelle Post), som er gebyrfrit, behandler sager fra både modtagere og afsendere og beder om ansøgning via dets onlineformular. Pakker fra store webshops rejser dog typisk under særlige vilkår, der udelukker mægling; så kan du stadig henvende dig til Bundesnetzagenturs forbrugertjeneste for postforhold (Verbraucherservice Post). Se [bortkomne pakker](guide:lost-parcel), [beskadigede pakker](guide:damaged-parcel) og [returneret til afsender](guide:returned-to-sender).

## J&T Express Germany kundeservice og kontakt

J&T Express Germanys kanaler, som læst på [dets kontaktside](https://www.jtexpress.de/get-help) 14. november 2026:

- **Telefon:** +49 6931090650 (069 31090650 i Tyskland), mandag til fredag 8:00 til 20:00, lukket på helligdage.
- **E-mail:** de-jtservice@jtexpress.de.
- **Livechat:** "Start Chat" på de engelske kontakt- og FAQ-sider, som læst 3. november 2026 (14. november siger de tyske sider "Chat starten").
- **Leveringsbilleder og persondata:** de-dpo@jtexpress.de (fra privatlivsmeddelelsen for leveringsbevis).
- **Kontor:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Kolofonen angiver den registrerede adresse Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Start alligevel hos butikken ved en onlineordre: den bookede leveringen hos J&T. Brug hjælpen på ordresiden ved en markedspladsordre. Ved en pakke, der er gået i stå, åbner Peeks link "Get help from J&T Express Germany" J&T's kontaktside.

## Sporing af J&T Express Germany-pakker med Peek

[Peek](/) angiver straks J&T Express Germany ud fra et `JTDE`-nummer ("Detected carrier"), skrevet med eller uden mellemrum og med store eller små bogstaver, og spørger J&T's egen sporing alene med nummeret: intet postnummer eller konto. Et link fra www.jtexpress.de/tracking med `?q=` og nummeret virker også; indeholder det en anden slags nummer, læser Peek nummeret som om du havde indsat det alene. Hvis det du har ikke er et `JTDE`-nummer, indsæt det alligevel: Peek følger over 5.500 transportører. At vælge J&T Express Germany med "Change" for et andet format hjælper ikke: Peek siger, at den "doesn’t issue numbers like this one".

Peek viser status, hver skanning på det nøjagtige tidspunkt og leveringstidspunktet. J&T angiver hver skanning som et præcist tidspunkt, så Peek viser det i din enheds tidszone; på peektracker.com og i iPhone- og Android-apps nævner den sidste linje under historikken den ("Times are in your time zone: …"). Skanninger vises på J&T's engelsk, selvom du læser dem på tysk på jtexpress.de. J&T giver intet sted, forventet leveringsdag eller vægt, så Peek viser intet kort. På en meget lang historik gemmer det de nyeste 100 skanninger. "Open the J&T Express Germany website" på pakkens side åbner dit nummer på J&T's sporing.

Indtil J&T skanner pakken bliver Peek ved med at spørge og viser "Waiting for J&T Express Germany" (eller, hvis J&T to dage senere stadig ikke kender nummeret, en opfordring til at tjekke det). Peek spørger ingen sporingstjenester for J&T Express Germany: hver skanning kommer fra J&T's egen sporing. Hvis J&T's sporing senere svarer uden skanning for en pakke, der allerede har nogle, beholder Peek de fundne skanninger og siger, hvis det varer ved: "The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking."

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut og op til hvert 2. minut fra kl. 6 lokal tid den dag J&T skanner pakken ude til levering, så længe J&T's egen sporing svarer; ellers hver time. Efter to dage uden ny skanning (12 timer mens den viser "Received by carrier") tjekker det hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det kan give besked om "Every scan", "Important steps" eller "Delivery only". Peek kan ikke kontakte J&T eller butikken for dig, ændre adressen eller bestille en ny levering.

## Spørgsmål om J&T Express Germany sporing

### Er J&T Express Germany troværdig?

Ja. J&T Express Germany GmbH, registreret i Frankfurt am Main, er det tyske selskab under J&T Express, en pakkekoncern stiftet i Indonesien i 2015 og børsnoteret i Hongkong. Tysklands posttilsyn Bundesnetzagentur opfører GmbH-selskabet i sit register over postudbydere siden 1. september 2026. J&T søger franchisepartnere i hele Tyskland til udbringning og afhentning. Hver sætning i statustabellen ovenfor er læst på rigtige J&T Express Germany-pakker.

### Hvilken nabo har min J&T-pakke?

J&T's sporing viser det: under leveringsskanningen klikker du på `Zustelldetails anzeigen` (`Click to view delivery details` på engelsk) og indtaster leveringspostnummeret for at se naboens navn og husnummer. Peek viser kun `Left with neighbor`, uden navn eller adresse.

### Har J&T Express pakkeshops i Tyskland?

J&T's tyske website lister ingen, men én J&T Express Germany-linje, som Peek kender, siger at pakken er afleveret på et udleveringssted med detaljerne i en e-mail fra J&T. På siden med leveringspræferencer kan du bede om levering til dig, til en nabo, i en reception eller på et sikkert sted på din adresse.

### Hvorfor bliver mit J&T sporingsnummer ikke fundet?

Tjek, at det starter med `JTDE` og har 12 cifre bagefter: numre fra J&T's andre netværk, som `JTUK` i Storbritannien, er ikke tyske. Hvis nummeret er rigtigt, har J&T måske endnu ikke pakken: sporingen svarer `Keine Abfrageergebnisse` (`No tracking records yet`), og Peek viser "Waiting for J&T Express Germany". Kender J&T stadig ikke nummeret to dage senere, og har intet andet svaret på det, beder Peek dig tjekke det, vælge en anden transportør eller slette pakken. Har J&T stadig intet efter flere dage, spørg butikken.

### Hvordan kontakter jeg J&T Express i Tyskland?

Ring på +49 6931090650 (mandag til fredag 8:00 til 20:00), brug livechatten på jtexpress.de eller send en e-mail til de-jtservice@jtexpress.de. Spørg ved en onlineordre butikken først: den bookede leveringen.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – sporing, op til 10 numre, sprog, genindlæste skanninger, besked uden poster, nabo-detaljer bag postnummeret, fem forsøg
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE-numre og hvor de findes, leveret ikke modtaget, forkert adresse, livechat; ingen leveringstider, forsøg eller reklamationsregler
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – link i varslingsmailen, postnummerkontrol, metoder med og uden kvittering, risiko på valgt sted, færre genleveringer og fejlleveringer, oplysninger bruges kun til den levering
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, åbningstider, chat, e-mail, kontoradresse
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – leveringsbilleder, seks måneder, klager, databeskyttelseskontakt
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franchisepartnere i hele Tyskland til levering og afhentning
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – grundlagt 2015 i Indonesien, børsnotering i Hongkong
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – navne, JTDE-formen, sporingslinks, sætninger fra sporingen på rigtige pakker og deres stadier, leveringsruter, leveringstyper, hvad der udelades, hjælpeside
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – engelske sætninger, nøjagtige skanningstider, intet sted, forventet dag eller vægt, navne og telefonnumre udeladt, nyeste 100 skanninger
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – andre J&T-netværks formater, ingen overdragelse til anden transportør, ingen sporingstjenester spurgt
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – sælgerens transportrisiko
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – synlig skade meldt ved levering, skjult skade inden syv dage, tekstform, rettidig afsendelse er nok
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – register over postudbydere: J&T Express Germany GmbH, opført 1. september 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – modtagere kan ansøge, onlineformular, gebyrfrit, særlige vilkår for webshop-pakker, Verbraucherservice Post
:::
