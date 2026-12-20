---
title: Cainiao spårning: nummer, statusar och kontakt
description: Spåra ett Cainiao-paket från AliExpress: vilka nummer som hör till Cainiao, vad varje status betyder, missad leverans och vem du ska kontakta vid stopp.
slug: cainiao-spara-paket
published: 2026-11-29
updated: 2026-11-29
---

Cainiao är Alibabas logistikkoncern: den skickar paket utomlands åt säljare på plattformar som AliExpress, och dess spårningssida, [global.cainiao.com](https://global.cainiao.com/), följer enbart Cainiao- och AliExpress-paket. Skriv in numret där eller i rutan ovan. På AliExpress hittar du numret under My Orders: leta upp beställningen och klicka på Tracking.

## Cainiao-spårningsnummer: hur det ser ut

Ingen Cainiao-sida beskriver formaten LP, CNG, DOFR eller CNFR. Webbplatsen tar bara emot bokstäver och siffror, och dess eget exempel är ett internationellt försändelsenummer: två bokstäver, nio siffror och sedan `HK`. Formaten, med påhittade siffror:

| Nummer | Vems det är |
| --- | --- |
| `LP12345678901234` | `LP` och 14 siffror: troligen Cainiao, men inte säkert. |
| `CNG12345678900000` | `CNG` och 14 siffror: Cainiao. |
| `DOFR1234567890123HD` | `DOFR` eller `CNFR`, 13 siffror och sedan `HD`: Cainiao. |
| `RR000000005CN` | Ett [internationellt försändelsenummer](guide:tracking-number-formats) (på engelska): Cainiaos webbplats spårar detta format, men det gör även posten, här [China Post](carrier:china-post). |
| `YT1234567890123456` | Inte Cainiao utan [YunExpress](carrier:yunexpress). |

Cainiaos spårning svarar även på andra format, som `AP` och 14 siffror. Ingen Cainiao-sida anger var numret visas utanför AliExpress, och ingen nämner sms till mottagare: se [hur du hittar ditt spårningsnummer](guide:find-tracking-number) (på engelska). Om sidan inte visar någon spårning ber Cainiao dig kontrollera att det verkligen är ett Cainiao- eller AliExpress-nummer.

## Cainiao-spårningsstatusar: vad de betyder

De viktigaste raderna, i den ordning ett paket får dem:

| Cainiao säger | Vad det betyder för dig |
| --- | --- |
| `Shipment information received by warehouse electronically` | Säljarens lager har mottagit orderuppgifterna. |
| `Warehouse packaging complete` | Säljarens lager har packat beställningen; ingen transportör har paketet ännu. |
| `Received by logistics company` | Den första skanningen hos en transportör. |
| `Export customs clearance complete` | Exporttullklareringen är klar; paketet är på väg. |
| `Departed from departure country/region` | Lämnar avsändarlandet. |
| `Import customs clearance started` | I tullen i ditt land ([vad som händer där](guide:customs), på engelska). |
| `Received by local delivery company` | Överlämnat till transportören som ska leverera det, inte till dig. |
| `Out for delivery` | Ute för leverans: sista sträckan. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Ett leveransförsök misslyckades; orsaken följer efter första meningen. |
| `Arrived at pick-up point. Package available for collection.` | Väntar på dig hos ett utlämningsställe. |
| `Package delivered` | Levererat till dig, eller uthämtat av dig. |

`Carrier update` är ett meddelande från Cainiao: paketet är under transport. `Accepted for transportation by postal service` innebär att en postpartner tar över efter överlämningen, inte en första skanning; `Delivery Carrier Accepted` betyder att den lokala transportören har paketet. Raden om utlämningsställe kvitteras av utlämningsstället, inte av dig; `Package delivered` följer när du hämtar ut det. `Processing delay at sorting center` är en försening, inte ett fel. `Delivery failed` avslutar leveransen efter gjorda försök. `Shipment cancelled` betyder att säljarens upphämtningsorder stängdes före någon upphämtning: försändelsen är avbruten och kommer inte att levereras, och Peek visar "Needs attention". För den lokala transportörens egna statusar, se [vad spårningsstatusar betyder](guide:tracking-statuses) (på engelska).

## Misslyckat leveransförsök, utlämningsställen och paketboxar hos Cainiao

Cainiao uppger att bolaget levererar lokalt i nio länder och regioner utan att namnge dem, och nämner på annat håll Spanien, Frankrike och Polen, där det har egna paketboxar. För Storbritannien, Irland och USA anger ingen Cainiao-sida vilken lokal transportör som levererar eller vilka regler som gäller för leveransförsök. Efter överlämningen visar knappen "View Contact Information" på spårningssidan den lokala transportörens uppgifter när Cainiao har dem.

Cainiaos `Tracking notice` säger att ekonomifrakt "doesn't include tracking after a package has been handed to a destination country/region's carrier." För namnet på den transportören, fråga säljaren eller se [vem som vanligtvis levererar paket från Kina](guide:tracking-from-china) (på engelska) i ditt land.

Cainiaos `Undelivered` täcker att ingen var hemma, en adress som föraren inte kunde hitta eller en leverans som bokats om eller skjutits upp på din begäran; Cainiao råder dig att be transportören om en ny leverans eller att hämta paketet. `Awaiting Collection` och `First Notification to recipient` betyder också att paketet väntar på dig. Hämta ut det direkt, råder Cainiao, "or it might be returned to the sender."

I Spanien, där Cainiao har ett eget nätverk och anger [Ecoscootings](carrier:ecoscooting) kontaktuppgifter som sina egna, säger Ecoscootings FAQ att man gör ett nytt försök inom 3 arbetsdagar efter ett misslyckat försök och sparar paket i sina utlämningsställen eller paketboxar i 14 dagar, med PIN-kod via mejl eller sms.

## Cainiao-spårningen uppdateras inte eller paketet saknas

**Ingen spårning ännu.** Cainiaos FAQ säger att spårning vanligtvis dyker upp inom 11 dagar efter avsändning; om inget har ändrats efter 12 dagar kan du kontakta säljaren. `Not Found` kan också betyda ett felaktigt nummer eller att transportören inte har registrerat paketet ännu.

**Fast efter ankomst till ditt land.** Cainiaos FAQ säger att mottagarlandet vanligtvis inte har skickat uppdateringar och föreslår att du frågar det lokala postkontoret. En felaktig adress eller ett felaktigt telefonnummer kan också stoppa det; vid tullbehandling ber Cainiao mottagare att kontakta tullen. Vid långa uppehåll, se [varför spårningen slutar uppdateras](guide:tracking-not-updating) (på engelska).

**Mycket försenat eller försvunnet.** Cainiao ber dig vänta till det senast utlovade leveransdatumet. Därefter, för en AliExpress-beställning, går du till Customer Service (under Help) eller Disputes&Reports på AliExpress. Inget reklamationsformulär för mottagare hittades hos Cainiao: återbetalningar går via AliExpress eller säljaren.

**Levererat men inte där.** Cainiao råder dig att kontakta avsändaren eller transportören. För AliExpress-paket kan sidan fråga "Did you receive it?" och länka till Help Center. Mer i [levererat men inte mottaget](guide:delivered-not-received) (på engelska).

**Returnerat.** `Unclaimed` och `Storage term expired` betyder att ingen hämtade paketet i tid, `Unsuccessful delivery` en otydlig adress eller ett felaktigt telefonnummer. Fråga säljaren vad som händer härnäst.

## Cainiao kundtjänst och kontaktnummer

Enligt vad som lästes den 9 oktober 2026 listar Cainiaos engelska kontaktsida inget telefonnummer. Den anger:

- **E-post**: `cainiaoglobalcs@service.cainiao.com`, under rubriken "Customer Service", utan att ange vem adressen betjänar.
- **AliExpress-beställningar**: en länk till AliExpress kundtjänst, vars Help Center erbjuder en "Online Service" märkt 24/7.

Numren på den kinesiska webbplatsen är till för Kina och handlare. Börja med säljaren eller AliExpress, och sedan transportören som syns i spårningen.

I Spanien listar Ecoscootings FAQ `+34 912 15 93 69`, gratisnumret `+34 800 00 03 69` och `customersupport@ecoscooting.com` (vardagar 9:00–18:00, helger 9:00–13:00); Cainiao Españas handlarsida anger det första numret, e-postadressen och samma tider. I Portugal anger Ecoscooting `+351 300 609 006`.

## Spåra ett Cainiao-paket med Peek

[Peek](/) visar dessa paket som "AliExpress / Cainiao". Peek känner igen `DOFR`-, `CNFR`-, `CNG`-, `AP`- och `CNBR`-nummer direkt; för `LP`-nummer och andra Cainiao-referenser som `CNUSUP` eller `CNMEX` frågar Peek Cainiao bland de troliga transportörerna. Internationella försändelsenummer som skrivs in ensamma går till posten, utom de som slutar på `TY`, `MI`, `XX` eller `GO`, där Peek även frågar Cainiao. För andra sådana nummer kan du klistra in `global.cainiao.com`-länken med `mailNoList=`, vilket når Cainiao oavsett nummer. Peek känner inte igen länkar från `track.cainiao.com` eller AliExpress-beställningar.

AliExpress ger dig ibland den lokala levererande transportörens eget nummer, som ett SDA-nummer för ett paket till Italien, medan Cainiao fortfarande har paketet. För vissa av dessa format frågar Peek både Cainiao och den transportören. Om båda känner igen numret ligger paketet kvar under AliExpress / Cainiao, och den levererande transportörens skanningar läggs till i historiken så snart den rapporterar paketet.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 30:e minut, även när paketet är ute för leverans (en timme efter en misslyckad kontroll); annars en gång i timmen. En manuell uppdatering väntar lika länge. Peek placerar varje skanning på en karta och kan meddela dig om varje skanning, enbart viktiga steg eller "Delivery only". När en annan transportör tar över leveransen följer Peek takten hos den transportör som levererar paketet. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek en gång i timmen, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Peek visar statusen, historiken, platsen för en skanning när Cainiao anger en, den förväntade leveransen som ett intervall av dagar när det anges, leveranstiden och den lokala transportörens nummer när Cainiao publicerar det. Peek kan inte kontakta Cainiao eller lämna in en reklamation åt dig.

## Frågor om Cainiao-spårning

### Var är mitt Cainiao-paket?

Den senaste spårningsraden visar dess skede, och en ort endast när skanningen anger en. Efter `Received by local delivery company` har en transportör i ditt land paketet; om ekonomispårning stannar där, fråga säljaren vilken.

### Är Cainiao seriöst?

Cainiao är Alibabas logistikkoncern, grundad 2013 och baserad i Hangzhou, Kina. AliExpress hänvisar sina köpare till Cainiaos spårningssida.

### Hur lång tid tar Cainiao på sig att leverera?

Det beror på fraktalternativet. Cainiaos löften till säljare, inte ett datum för din beställning: Premium tar 5 till 10 kalenderdagar till länder med hög efterfrågan som Spanien, Nederländerna, Storbritannien och Belgien; Standard 10 till 18 dagar till nyckelländer (7 som snabbast efter upphämtning, till Storbritannien, Frankrike eller Tyskland); Economy 20 till 45.

### Hur länge sparar Cainiao paket?

Cainiao anger inget antal dagar och råder dig att hämta paketet direkt. I Spanien anger Ecoscootings FAQ 14 dagar i sina utlämningsställen och paketboxar.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – endast Cainiao och AliExpress, exempelnummer
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – bokstäver och siffror
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statusar, hämtfrist
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – förseningar, tull, returer, tvister
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – ekonomimeddelande, kontaktknapp
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, nio länder
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Spanien, Frankrike, Polen, paketboxar
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – leveranstider
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-post, AliExpress-länk
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kinesiska nummer
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – eget nätverk i Spanien, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – spanska och portugisiska linjer, 3 dagar, 14 dagar
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar, `Shipment cancelled` för en stängd upphämtningsorder
:::
