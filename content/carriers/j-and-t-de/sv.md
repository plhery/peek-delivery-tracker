---
title: J&T Express Germany spårning: JTDE-nummer och statusar
description: Spåra ett J&T Express-paket i Tyskland: hur ett JTDE-nummer ser ut, vad varje statusrad betyder och vad du gör om paketet är försenat eller saknas.
slug: jt-express-germany-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) är det tyska nätverket inom paketkoncernen J&T Express: det levererar paket i Tyskland. Om en butik skickade din beställning med J&T börjar spårningsnumret med `JTDE`: klistra in det i rutan ovan eller slå upp det i [J&T:s egen spårning på jtexpress.de](https://www.jtexpress.de/tracking). Butiken som skickade din beställning har numret i sitt leveransmejl eller på din ordersida.

## J&T Express Germany spårningsnummer: så ser det ut

J&T:s FAQ säger att spårningsnumren börjar med JTDE. Peek känner bara till en form för dem: `JTDE` följt av 12 siffror, totalt 16 tecken. Med påhittade siffror:

| Nummer (påhittat) | Vad det är |
| --- | --- |
| `JTDE000000000005` | `JTDE` och 12 siffror: ett J&T Express Germany-paket. Peek anger J&T Express Germany direkt. |
| `JTDE00000000000` | En siffra för kort: inte J&T Express Germanys format, och Peek känner inte igen någon transportör. Kontrollera om en siffra saknas. |

Om ett nummer har en siffra för lite eller för mycket efter `JTDE` och ingen transportör svarar på det, uppger paketets sida på peektracker.com det ("This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped." eller "… but has one character too many, so it may be mistyped.") och ber dig jämföra det med ditt leveransmeddelande.

**Var du hittar det.** J&T säger att avsändaren ger det till dig och att det finns på butikens ordersida, i orderbekräftelsen, i leveransmejl eller sms, i mejl som aviserar eller bekräftar leveransen samt på paketets etikett. Hittar du det inte hänvisar J&T dig till avsändaren eller shoppingplattformens kundtjänst. Se även [hur du hittar ett spårningsnummer](guide:find-tracking-number).

J&T:s spårning tar upp till 10 nummer i samma sökning, åtskilda med mellanslag eller kommatecken.

**Nummer som liknar varandra.** J&T:s nätverk i andra länder har egna spårningssidor och nummer: `JTUK` och 12 siffror är [J&T Express UK](carrier:j-and-t-uk), `JTAU` och 12 siffror [J&T Express Australia](carrier:j-and-t-au), `JTE` och 12 siffror [J&T Express Middle East](carrier:j-and-t-middle-east), och `JT` med 13 siffror används av J&T i Sydostasien och Kina ([J&T Express China](carrier:j-and-t-cn)). Endast `JTDE` tillhör det tyska nätverket. Om J&T:s spårning svarar `Keine Abfrageergebnisse` (`No tracking records yet` på engelska), eller Peek fortsätter visa "Waiting for J&T Express Germany", jämför numret med butikens mejl eller fråga butiken.

## J&T Express Germany spårningsstatusar förklarade

J&T:s spårning ger varje skanning som ett klockslag och en mening, utan ort. Den öppnas på tyska; byt sida till engelska eller kinesiska i språkmenyn så laddas skanningarna om på det språket. Peek begär meningarna på engelska, så dessa är vad Peek visar i den ordning ett paket möter dem:

| J&T:s status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T har hämtat paketet hos avsändaren. | "Received by carrier" |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Har nått ett av J&T:s sorteringscenter. | "In transit" |
| `The shipment is dispatched from the transit center to the next destination` | Har lämnat centret mot nästa stopp. | "In transit" |
| `Your package has been loaded and is on its way to you` | Det är i leveransbilen: ute för leverans. | "Out for delivery" |
| `Delivery failed because the address could not be found` | Chauffören hittade inte din adress. | "Delivery attempted" |
| `Delivery failed, customer refused to accept` | Mottagaren vägrade ta emot paketet. | "Delivery attempted" |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Chauffören lämnade paketet vid ett utlämningsställe: J&T mejlar dig uppgifterna för att hämta det. | "Ready for pickup" |
| `Your package has been successfully delivered.` | Levererat. J&T lägger till hur (se nedan). | "Delivered" |
| `Returns have begun` | Efter en misslyckad leverans är paketet på väg tillbaka till avsändaren. | "Returned to sender" |
| `The shipment has been returned` | Returen är klar. | "Returned to sender" |

En mening som inte finns i tabellen följer de regler Peek använder för alla transportörer; en som Peek inte känner igen visas som J&T skrev den och räknas som "In transit", såvida inte paketet redan är ute för leverans eller längre fram: då förblir statusen som den var.

Lastningsraden kan dyka upp flera gånger: J&T skriver den en gång per leveransrunda. Leveransraden fortsätter med leveranstypen i 【】-parenteser och avslutas med en kundtjänstrad. Peek tar bort den raden och behåller typen, utan parenteser, bara när den är en av dessa sex:

- `Left with neighbor`: hos en granne;
- `Front Door Porch`: vid ytterdörren;
- `Front Desk Reception`: i en reception;
- `Garden Yard`: i trädgården eller på gården;
- `Mailbox`: i brevlådan;
- `Garage`: i garaget.

Ett paket lämnat hos en granne lyder alltså `Your package has been successfully delivered. The delivery type is Left with neighbor.` i Peek.

**Vilken granne?** På J&T:s spårning har den skanningen `Zustelldetails anzeigen` (`Click to view delivery details` på den engelska sidan). Klicka på den och ange leveransadressens postnummer för att se grannens namn och husnummer; efter fem felaktiga postnummer måste du vänta innan du försöker igen. Peek frågar med enbart numret och visar bara att paketet lämnades hos en granne: inget namn och ingen adress. Det utelämnar alla namn eller telefonnummer i en J&T-rad.

## J&T Express Germany leverans: grannar, säkra platser och foton

I de historiker Peeks kod innehåller lastar J&T:s kurir paketet för en leveransrunda och levererar det, lämnar det hos ett utlämningsställe eller rapporterar varför leveransen misslyckades. Peeks kod visar ingen överlämning till någon annan transportör: J&T:s spårning följer paketet tills det är levererat. Chauffören vid din dörr kan arbeta för en av J&T:s franchisepartners: på J&T:s webbplats står att de söker partners i hela Tyskland vars team levererar paket.

**Ute för leverans.** `Your package has been loaded and is on its way to you` betyder att paketet är ute på en leveransrunda. I dessa historiker kommer den timmar före leveransen samma morgon. J&T:s spårning ger inget leveransfönster eller förväntad dag, så Peek kan inte heller visa något.

**Leveransval.** Leveransaviseringen per e-post för ditt paket innehåller en länk till [J&T:s sida för leveransval](https://www.jtexpress.de/delivery-preference). Bekräfta ditt postnummer och välj sedan en av metoderna J&T erbjuder: kvitterat av dig, av en granne (du anger namn och om personen bor bredvid eller på din våning) eller i en reception, eller lämnat utan kvittens vid ytterdörren, i trädgården, i brevlådan eller i garaget. J&T säger att chauffören följer ditt val, vilket undviker omleveranser och felleveranser, och att det du fyller i bara används för just den leveransen. Väljer du en plats utan kvittens varnar sidan för att förlustrisken är din så snart paketet lämnats där. Om paketets status inte längre tillåter ett val meddelar sidan det.

**Leveransfoto.** J&T:s integritetspolicy för leveransbevis anger att chauffören fotograferar paketet vid överlämning till dig eller på en avtalad plats, och bara tar med paketet och den behövliga delen av platsen i bild; den som råkar komma med suddas automatiskt. J&T raderar fotot sex månader efter leverans som regel, kan spara det tills en reklamation som gjorts under den tiden är avslutad och kan visa det för avsändaren för att lösa en reklamation.

**Nekat eller ej hittat.** Efter `Delivery failed, customer refused to accept` lastade kuriren paketet för en ny runda nästa morgon i de historiker Peeks kod innehåller. Kontrollera adressen på din order efter `Delivery failed because the address could not be found`. Saknas något, som lägenhetsnummer eller namnet på porttelefonen, meddela butiken direkt: den bokade leveransen med adressen du gav. J&T:s FAQ säger också att man genast ska kontakta avsändaren eller shoppingplattformen: när ett paket väl har skickats beror möjligheten att ändra adress på var det befinner sig och avsändarens regler. `Returns have begun` kan följa efter en misslyckad leverans. Se [hur du ändrar leveransadress](guide:change-delivery-address) och [missade leveranser](guide:missed-delivery).

**Försök och uthämtning.** J&T:s webbplats anger varken antal leveransförsök, liggetid eller leveranstider och listar inga paketombud, paketboxar eller depåer där du kan hämta ett paket. En J&T Express Germany-rad som Peeks kod känner till säger dock att paketet lämnats på ett utlämningsställe med detaljerna i ett mejl från J&T. Fråga butiken eller titta i dina leveransmeddelanden.

## J&T Express-paket försenat, borta eller returnerat

Butiken valde J&T, så vid en onlinebeställning är butiken din första kontakt. Enligt tysk lag bär säljaren transportrisken för förlust eller skada när du som konsument handlar av ett företag, om du inte själv anlitat transportören utan att säljaren nämnt den i förväg.

**Rör sig inte.** J&T publicerar inga leveranstider för mottagare. Ett paket som visar "Received by carrier" eller "In transit" utan ny rad på fyra dagar får en markering i Peek med dagen för sin senaste rad ("No tracking update since Mon 12 Oct") och länken "Get help from J&T Express Germany". Händer inget efter det, fråga butiken eller ring J&T:s hotline med ditt nummer. Mer om [spårning som inte uppdateras](guide:tracking-not-updating).

**Ingen spårning ännu.** Ett nummer som J&T:s spårning inte känner till ännu visas som "Waiting for J&T Express Germany". Butiker skapar ofta numret innan de lämnar ifrån sig paketet. Om J&T två dagar senare fortfarande inte känner till numret och inget annat svarat på det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. Kontrollera numret med butiken och fråga om paketet verkligen skickats.

**Levererat men inte mottaget.** Läs leveransraden i Peek: om den anger en plats som `Mailbox` eller `Garage`, titta där; om den säger `Left with neighbor`, fråga dina grannar eller slå upp grannen på J&T:s spårning (se ovan). J&T:s FAQ ber dig också kolla om familj, granne eller fastighetspersonal tagit emot paketet. Fortfarande borta? Anmäl det till J&T:s hotline och be butiken om återbetalning eller ett nytt paket med ditt spårningsnummer. Se även [levererat men inte mottaget](guide:delivered-not-received).

**Förlorat, skadat eller returnerat.** Be butiken om återbetalning eller ersättning med ditt spårningsnummer. J&T:s FAQ ger inget reklamationsformulär, inga tidsfrister och ingen ersättning för mottagare; tysk lag styr tidsfristerna. Enligt § 438 i Handelsgesetzbuch (HGB) ska synliga skador anmälas senast vid leverans (det räcker att säga till chauffören) och dolda skador inom sju dagar från leverans i textform, till exempel via e-post till J&T; det räcker att skicka i tid för att hålla fristen. Kan du inte enas med J&T om ett förlorat eller skadat paket kan du vända dig till Bundesnetzagenturs postala skiljenämnd (Schlichtungsstelle Post), som är avgiftsfri, prövar ärenden från både mottagare och avsändare och ber dig ansöka via dess webbformulär. Paket från stora webbutiker går dock oftast under särskilda villkor som utesluter skiljeförfarande; då kan du ändå vända dig till Bundesnetzagenturs konsumenttjänst för postfrågor (Verbraucherservice Post). Se [borttappade paket](guide:lost-parcel), [skadade paket](guide:damaged-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## J&T Express Germany kundtjänst och kontakt

J&T Express Germanys kanaler enligt [dess kontaktsida](https://www.jtexpress.de/get-help) den 14 november 2026:

- **Telefon:** +49 6931090650 (069 31090650 inom Tyskland), måndag till fredag 8:00–20:00, stängt på helgdagar.
- **E-post:** de-jtservice@jtexpress.de.
- **Livechatt:** "Start Chat" på de engelska kontakt- och FAQ-sidorna per den 3 november 2026 (den 14 november säger de tyska sidorna "Chat starten").
- **Leveransfoton och personuppgifter:** de-dpo@jtexpress.de (från integritetspolicyn för leveransbevis).
- **Kontor:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Det juridiska meddelandet anger den registrerade adressen Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Vid en onlinebeställning börjar du ändå med butiken: det var den som bokade leveransen hos J&T. För en marknadsplatsorder använder du hjälpen på ordersidan. På ett paket som slutat röra sig öppnar Peeks länk "Get help from J&T Express Germany" J&T:s kontaktsida.

## Spåra J&T Express Germany-paket med Peek

[Peek](/) anger J&T Express Germany direkt utifrån ett `JTDE`-nummer ("Detected carrier"), med eller utan mellanslag och med stora eller små bokstäver, och frågar J&T:s egen spårning med enbart numret: inget postnummer eller konto. En länk från www.jtexpress.de/tracking med `?q=` och numret fungerar också; innehåller den ett annat slags nummer läser Peek det som om du klistrat in det ensamt. Om det du har inte är ett `JTDE`-nummer, klistra in det ändå: Peek följer mer än 5 500 transportörer. Att välja J&T Express Germany med "Change" för en annan form hjälper inte: Peek säger att det "doesn’t issue numbers like this one".

Peek visar statusen, varje skanning på dess exakta tidpunkt och leveranstiden. J&T anger varje skanning som ett exakt ögonblick, så Peek visar det i din enhets tidszon; på peektracker.com och i iPhone- och Android-apparna nämner sista raden under historiken den ("Times are in your time zone: …"). Skanningar visas på J&T:s engelska, även om du läser dem på tyska på jtexpress.de. J&T ger ingen ort, ingen förväntad leveransdag och ingen vikt, så Peek visar ingen karta. På en mycket lång historik behåller det de 100 nyaste skanningarna. "Open the J&T Express Germany website" på paketets sida öppnar ditt nummer på J&T:s spårning.

Tills J&T skannar paketet fortsätter Peek fråga och visar "Waiting for J&T Express Germany" (eller, om J&T fortfarande inte känner till numret två dagar senare, en uppmaning att kontrollera det). Peek frågar inga spårningstjänster för J&T Express Germany: varje skanning kommer från J&T:s egen spårning. Om J&T:s spårning senare svarar utan skanning för ett paket som redan har skanningar behåller Peek de skanningar som hittats och säger, om det fortsätter: "The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking."

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut och upp till varannan minut från 6:00 lokal tid den dag J&T skannar paketet ute för leverans, så länge J&T:s egen spårning svarar; annars varje timme. Efter två dagar utan ny skanning (12 timmar medan det visar "Received by carrier") kontrollerar det varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig om "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta J&T eller butiken åt dig, ändra adressen eller boka en ny leverans.

## Frågor om J&T Express Germany spårning

### Är J&T Express Germany seriöst?

Ja. J&T Express Germany GmbH, registrerat i Frankfurt am Main, är det tyska bolaget i J&T Express, en paketkoncern grundad i Indonesien 2015 och börsnoterad i Hongkong. Tysklands posttillsynsmyndighet Bundesnetzagentur listar bolaget i sitt register över postoperatörer sedan 1 september 2026. J&T söker franchisepartners i hela Tyskland för leverans och upphämtning. Varje mening i statustabellen ovan har lästs på riktiga J&T Express Germany-paket.

### Vilken granne har mitt J&T-paket?

J&T:s spårning visar det: klicka på `Zustelldetails anzeigen` (`Click to view delivery details` på engelska) under leveransskanningen och ange leveransadressens postnummer för att se grannens namn och husnummer. Peek visar bara `Left with neighbor`, utan namn eller adress.

### Har J&T Express paketombud i Tyskland?

J&T:s tyska webbplats listar inga, men en J&T Express Germany-rad som Peek känner till säger att paketet levererats till ett utlämningsställe med detaljerna i ett mejl från J&T. På sidan för leveransval kan du begära leverans till dig, till en granne, i en reception eller på en säker plats vid din adress.

### Varför hittas inte mitt J&T spårningsnummer?

Kontrollera att det börjar med `JTDE` och har 12 siffror efteråt: nummer från J&T:s andra nätverk, som `JTUK` i Storbritannien, är inte tyska. Om numret stämmer kanske J&T inte har paketet ännu: spårningen svarar `Keine Abfrageergebnisse` (`No tracking records yet`), och Peek visar "Waiting for J&T Express Germany". Om J&T två dagar senare fortfarande inte känner till numret och inget annat svarat på det ber Peek dig kontrollera det, välja en annan transportör eller radera paketet. Har J&T fortfarande inget efter flera dagar, fråga butiken.

### Hur kontaktar jag J&T Express i Tyskland?

Ring +49 6931090650 (måndag till fredag 8:00–20:00), använd livechatten på jtexpress.de eller mejla de-jtservice@jtexpress.de. Vid en onlinebeställning frågar du butiken först: den bokade leveransen.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – spårning, upp till 10 nummer, språk, omladdade skanningar, meddelande utan poster, grannuppgifter bakom postnumret, fem försök
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE-nummer och var de finns, levererat ej mottaget, fel adress, livechatt; inga leveranstider, försök eller reklamationsregler
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – länk i aviseringsmejlet, postnummerkontroll, metoder med och utan kvittens, risk på vald plats, färre omleveranser och felleveranser, uppgifter används bara för den leveransen
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, tider, chatt, e-post, kontorsadress
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – leveransfoton, sex månader, reklamationer, kontakt för dataskydd
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franchisepartners i hela Tyskland för leverans och upphämtning
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – grundat 2015 i Indonesien, börsnotering i Hongkong
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – namn, JTDE-formen, spårningslänkar, meningar från spårningen på riktiga paket och deras stadier, leveransrundor, leveranstyper, vad som utelämnas, hjälpsida
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – engelska meningar, exakta skanningstider, ingen ort, förväntad dag eller vikt, namn och telefonnummer utelämnade, nyaste 100 skanningar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – andra J&T-nätverks format, ingen överlämning till annan transportör, inga spårningstjänster tillfrågade
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – säljarens transportrisk
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – synlig skada anmäld vid leverans, dold skada inom sju dagar, textform, att skicka i tid räcker
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – register över postoperatörer: J&T Express Germany GmbH, upptagen 1 september 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – mottagare får ansöka, webbformulär, avgiftsfritt, särskilda villkor för webbutikspaket, Verbraucherservice Post
:::
