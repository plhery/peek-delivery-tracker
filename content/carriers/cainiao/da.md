---
title: Cainiao sporing: numre, statusser og kundeservice
description: Spor en Cainiao-pakke fra AliExpress: hvilke numre der er Cainiaos, hvad hver status betyder, hvor en uafhentet pakke venter, og hvem du spørger.
slug: cainiao-spor-pakke
published: 2026-10-11
updated: 2026-11-17
---

Cainiao er Alibabas logistikkoncern: den sender pakker til udlandet for sælgere på platforme som AliExpress, og dens sporingsside, [global.cainiao.com](https://global.cainiao.com/), følger kun Cainiao- og AliExpress-pakker. Skriv nummeret der eller i feltet ovenfor. På AliExpress finder du nummeret under My Orders: find ordren og klik på Tracking.

## Cainiao-sporingsnummer: sådan ser det ud

Ingen Cainiao-side oplyser formerne LP, CNG, DOFR eller CNFR. Dens hjemmeside accepterer kun bogstaver og cifre, og dens eget eksempel er et postforsendelsesnummer: to bogstaver, ni cifre og derefter HK. Formerne med opdigtede cifre:

| Nummer | Hvem det tilhører |
| --- | --- |
| `LP12345678901234` | LP og 14 cifre: sandsynligvis Cainiao, dog ikke sikkert. |
| `CNG12345678900000` | CNG og 14 cifre: Cainiao. |
| `DOFR1234567890123HD` | DOFR eller CNFR, 13 cifre og derefter HD: Cainiao. |
| `RR000000005CN` | Et [postforsendelsesnummer](guide:tracking-number-formats): Cainiaos side sporer denne form, men det gør postvæsenet også, her [China Post](carrier:china-post). |
| `YT1234567890123456` | Ikke Cainiao, men [YunExpress](carrier:yunexpress). |

Cainiaos sporing svarer også på andre former, såsom AP og 14 cifre. Ingen Cainiao-side angiver, hvor nummeret fremgår uden for AliExpress, og ingen nævner SMS til modtagere: se [hvordan du finder dit sporingsnummer](guide:find-tracking-number). Hvis siden ikke viser nogen sporing, beder Cainiao dig tjekke, at det virkelig er et Cainiao- eller AliExpress-nummer.

## Cainiao-sporingsstatusser: hvad de betyder

De vigtigste linjer i den rækkefølge, en pakke møder dem:

| Cainiao skriver | Hvad det betyder for dig |
| --- | --- |
| `Shipment information received by warehouse electronically` | Sælgerens lager har ordredataene. |
| `Warehouse packaging complete` | Sælgerens lager har pakket ordren; ingen transportør har den endnu. |
| `Received by logistics company` | Den første transportørscanning. |
| `Export customs clearance complete` | Eksportfortoldningen er færdig; pakken er i transit. |
| `Departed from departure country/region` | Forlader afsendelseslandet. |
| `Import customs clearance started` | I tolden i dit land ([hvad der sker der](guide:customs)). |
| `Received by local delivery company` | Overdraget til den transportør, der skal levere den, ikke til dig. |
| `Out for delivery` | Ude til levering: den sidste strækning. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Et forsøg mislykkedes; årsagen følger efter første sætning. |
| `Arrived at pick-up point. Package available for collection.` | Venter på dig ved et afhentningssted. |
| `Package delivered` | Leveret til dig eller hentet af dig. |

`Carrier update` er en Cainiao-meddelelse: pakken er i transit. `Accepted for transportation by postal service` er en postpartner, der overtager efter overdragelsen, ikke en første scanning; `Delivery Carrier Accepted` betyder, at den lokale transportør har den. Afhentningsstedets linje kvitteres af afhentningsstedet, ikke af dig; `Package delivered` følger, når du henter den. `Processing delay at sorting center` er en forsinkelse, ikke en fejl. `Delivery failed` afslutter leveringen efter forsøgene. `Shipment cancelled` betyder, at sælgerens afhentningsordre blev lukket inden nogen afhentning: forsendelsen er annulleret og bliver ikke leveret, og Peek viser "Needs attention". For den lokale transportørs egne statusser, se [hvad sporingsstatusser betyder](guide:tracking-statuses).

## Cainiao leveringsforsøg mislykkedes, afhentningssteder og pakkebokse

Cainiao oplyser, at de leverer lokalt i ni lande og regioner uden at nævne dem, og nævner andetsteds Spanien, Frankrig og Polen, hvor de har egne pakkebokse. For Storbritannien, Irland og USA nævner ingen Cainiao-side den lokale transportør eller giver regler om leveringsforsøg. Efter overdragelsen viser sporingssidens knap "View Contact Information" den lokale transportørs oplysninger, når Cainiao har dem.

Cainiaos `Tracking notice` siger, at økonomiforsendelse "ikke omfatter sporing, efter en pakke er overdraget til et bestemmelseslands eller en regions transportør." Spørg sælgeren om den transportørs navn, eller se [hvem der typisk leverer pakker fra Kina](guide:tracking-from-china) i dit land.

Cainiaos `Undelivered` dækker ingen hjemme, en adresse som chaufføren ikke kunne finde, eller en levering omplanlagt eller udskudt efter dit ønske; de råder til at bede transportøren om genlevering eller hente pakken. `Awaiting Collection` og `First Notification to recipient` betyder også, at den venter på dig. Hent den med det samme, råder Cainiao, "ellers kan den blive returneret til afsenderen."

I Spanien, hvor Cainiao har sit eget netværk og opgiver [Ecoscooting](carrier:ecoscooting)s kontaktoplysninger som sine egne, siger Ecoscootings FAQ, at de forsøger igen inden for 3 arbejdsdage efter et mislykket forsøg og opbevarer pakker ved deres afhentningssteder eller pakkebokse i 14 dage og sender PIN-koden pr. e-mail eller SMS.

## Cainiao-sporing opdaterer ikke eller pakke forsvundet

**Ingen sporing endnu.** Cainiaos FAQ siger, at sporing normalt vises inden for 11 dage efter afsendelse; hvis intet har ændret sig efter 12 dage, kan du kontakte sælgeren. `Not Found` kan også betyde et forkert nummer eller, at transportøren endnu ikke har registreret pakken.

**Sidder fast efter ankomst til dit land.** Cainiaos FAQ siger, at bestemmelseslandet som regel ikke har sendt opdateringer, og foreslår at spørge det lokale postkontor. En forkert adresse eller et forkert telefonnummer kan også forsinke den; i tolden beder Cainiao modtagere om at kontakte toldmyndighederne. Ved lange pauser, se [hvorfor sporingen holder op med at opdatere](guide:tracking-not-updating).

**Meget forsinket eller bortkommet.** Cainiao beder dig vente til den seneste lovede leveringsdato. Derefter går du for en AliExpress-ordre til Customer Service (under Help) eller Disputes&Reports på AliExpress. Der er ikke fundet nogen Cainiao-reklamationsformular for modtagere: refusioner går gennem AliExpress eller sælgeren.

**Leveret, men ikke der.** Cainiao råder til at kontakte afsenderen eller transportøren. For AliExpress-pakker kan siden spørge "Did you receive it?" og linke til Help Center. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Returneret.** `Unclaimed` og `Storage term expired` betyder, at ingen hentede den i tide, `Unsuccessful delivery` en uklar adresse eller et uklart telefonnummer. Spørg sælgeren, hvad der nu sker.

## Cainiao kundeservice og kontaktnummer

Den 9. oktober 2026 angav Cainiaos engelske kontaktside intet telefonnummer. Den giver:

- **E-mail**: cainiaoglobalcs@service.cainiao.com, som "Customer Service", uden at sige hvem den betjener.
- **AliExpress-ordrer**: et link til AliExpress kundeservice, hvis Help Center tilbyder en "Online Service" mærket 24/7.

Numrene på dens kinesiske side betjener Kina og erhvervskunder. Start med sælgeren eller AliExpress, og derefter den transportør, der står i sporingen.

I Spanien oplyser Ecoscootings FAQ +34 912 15 93 69, gratisnummeret +34 800 00 03 69 og customersupport@ecoscooting.com (hverdage 9:00–18:00, weekender 9:00–13:00); Cainiao Españas erhvervsside oplyser det første nummer, e-mailen og samme åbningstider. I Portugal oplyser Ecoscooting +351 300 609 006.

## Spor en Cainiao-pakke med Peek

[Peek](/) viser disse pakker som "AliExpress / Cainiao". Den genkender DOFR-, CNFR-, CNG-, AP- og CNBR-numre med det samme; for LP-numre og andre Cainiao-referencer som CNUSUP eller CNMEX spørger den Cainiao blandt de sandsynlige transportører. Postforsendelsesnumre indtastet alene går til postvæsenet, undtagen dem der ender på TY, MI, XX eller GO, som den også spørger Cainiao om. For andre postforsendelsesnumre indsætter du linket fra global.cainiao.com med `mailNoList=`, som rammer Cainiao uanset nummeret. Den genkender ikke links fra track.cainiao.com eller AliExpress-ordrer.

AliExpress giver dig nogle gange den leverende transportørs eget nummer, såsom et SDA-nummer for en pakke til Italien, mens Cainiao stadig har pakken. For nogle af disse former spørger Peek Cainiao ved siden af den transportør. Hvis begge kender det, bliver pakken under AliExpress / Cainiao, og den leverende transportørs scanninger tilføjes historikken, så snart den rapporterer pakken.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker den op til hvert 30. minut, selv når pakken er ude til levering (en time efter et mislykket tjek); ellers hver time. En manuel opdatering venter lige så længe. Den sætter hver scanning på et kort og kan give dig besked om hver scanning, kun vigtige trin eller "Delivery only". Når en anden transportør overtager leveringen, følger Peek rytmen hos den transportør, der leverer pakken. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den viser status, historik, stedet for en scanning når Cainiao oplyser et, forventet levering som et interval af dage når det gives, leveringstidspunktet og den lokale transportørs nummer når Cainiao offentliggør det. Den kan ikke kontakte Cainiao eller oprette en reklamation for dig.

## Spørgsmål om Cainiao-sporing

### Hvor er min Cainiao-pakke?

Den seneste sporingslinje viser dens trin, og kun en by når scanningen nævner én. Efter `Received by local delivery company` har en transportør i dit land den; hvis økonomisporing stopper der, så spørg sælgeren hvilken.

### Er Cainiao troværdigt?

Cainiao er Alibabas logistikkoncern, grundlagt i 2013 og med hovedkvarter i Hangzhou, Kina. AliExpress sender sine købere til Cainiaos sporingsside.

### Hvor lang tid er Cainiao om at levere?

Det afhænger af forsendelsesvalget. Cainiaos løfter til sælgere, ikke en dato for din ordre: Premium tager 5 til 10 kalenderdage til lande med høj efterspørgsel som Spanien, Holland, Storbritannien og Belgien; Standard 10 til 18 dage til nøglelande (7 som det hurtigste efter afhentning til Storbritannien, Frankrig eller Tyskland); Economy 20 til 45.

### Hvor længe opbevarer Cainiao pakker?

Cainiao angiver intet antal dage og råder til at hente pakken med det samme. I Spanien oplyser Ecoscootings FAQ 14 dage ved dets afhentningssteder og pakkebokse.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – kun Cainiao og AliExpress, eksempelnummer
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – bogstaver og cifre
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statusser, afhentningsfrist
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – forsinkelser, told, returneringer, tvister
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – økonomimeddelelse, kontaktknap
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, ni lande
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Spanien, Frankrig, Polen, pakkebokse
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – leveringstider
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-mail, AliExpress-link
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kinesiske numre
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – eget netværk i Spanien, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – spanske og portugisiske linjer, 3 dage, 14 dage
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek viser, `Shipment cancelled` for en lukket afhentningsordre
:::
