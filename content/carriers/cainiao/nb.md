---
title: Cainiao sporing: numre, statuser og kundeservice
description: Spor en Cainiao-pakke fra AliExpress: hvilke numre som tilhører Cainiao, hva hver status betyr, hvor en uavhentet pakke venter og hvem du kontakter.
slug: cainiao-sporing
published: 2026-10-11
updated: 2026-11-17
---

Cainiao er Alibabas logistikkonsern: det sender pakker til utlandet for selgere på plattformer som AliExpress, og sporingssiden [global.cainiao.com](https://global.cainiao.com/) følger kun Cainiao- og AliExpress-pakker. Skriv nummeret der eller i feltet over. På AliExpress finner du nummeret under My Orders: finn bestillingen og klikk på Tracking.

## Cainiao-sporingsnummer: slik ser det ut

Ingen Cainiao-side oppgir formene LP, CNG, DOFR eller CNFR. Nettsiden godtar kun bokstaver og sifre, og dens eget eksempel er et postforsendelsesnummer: to bokstaver, ni sifre og deretter HK. Formene, med oppdiktede sifre:

| Nummer | Hvem det tilhører |
| --- | --- |
| `LP12345678901234` | LP og 14 sifre: trolig Cainiao, men ikke sikkert. |
| `CNG12345678900000` | CNG og 14 sifre: Cainiao. |
| `DOFR1234567890123HD` | DOFR eller CNFR, 13 sifre og deretter HD: Cainiao. |
| `RR000000005CN` | Et [postforsendelsesnummer](guide:tracking-number-formats): Cainiaos side sporer denne formen, men det gjør posten også, her [China Post](carrier:china-post). |
| `YT1234567890123456` | Ikke Cainiao, men [YunExpress](carrier:yunexpress). |

Cainiaos sporing svarer også på andre former, som AP og 14 sifre. Ingen Cainiao-side sier hvor nummeret står utenfor AliExpress, og ingen nevner SMS til mottakere: se [hvordan du finner sporingsnummeret ditt](guide:find-tracking-number). Hvis siden ikke viser noen sporing, ber Cainiao deg sjekke at det virkelig er et Cainiao- eller AliExpress-nummer.

## Cainiao-sporingsstatuser: hva de betyr

Hovedlinjene i den rekkefølgen en pakke møter dem:

| Cainiao sier | Hva det betyr for deg |
| --- | --- |
| `Shipment information received by warehouse electronically` | Selgerens lager har ordredataene. |
| `Warehouse packaging complete` | Selgerens lager har pakket ordren; ingen transportør har den ennå. |
| `Received by logistics company` | Første skanning hos transportør. |
| `Export customs clearance complete` | Eksportfortollingen er ferdig; pakken er i transitt. |
| `Departed from departure country/region` | Forlater avsenderlandet. |
| `Import customs clearance started` | I tollen i ditt land ([hva som skjer der](guide:customs)). |
| `Received by local delivery company` | Overlevert til transportøren som skal levere den, ikke til deg. |
| `Out for delivery` | Ute til levering: siste etappe. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Et forsøk mislyktes; årsaken følger etter første setning. |
| `Arrived at pick-up point. Package available for collection.` | Venter på deg ved et hentested. |
| `Package delivered` | Levert til deg eller hentet av deg. |

`Carrier update` er en Cainiao-melding: pakken er i transitt. `Accepted for transportation by postal service` er en postpartner som tar over etter overleveringen, ikke en første skanning; `Delivery Carrier Accepted` betyr at den lokale transportøren har den. Hentestedets linje kvitteres av hentestedet, ikke av deg; `Package delivered` følger når du henter den. `Processing delay at sorting center` er en forsinkelse, ikke en feil. `Delivery failed` avslutter leveringen etter forsøkene. `Shipment cancelled` betyr at selgerens henteordre ble lukket før noen henting: sendingen er kansellert og blir ikke levert, og Peek viser «Needs attention». For den lokale transportørens egne statuser, se [hva sporingsstatuser betyr](guide:tracking-statuses).

## Cainiao leveringsforsøk mislyktes, hentesteder og pakkebokser

Cainiao sier at de leverer lokalt i ni land og regioner uten å navngi dem, og nevner annetsteds Spania, Frankrike og Polen, der de har egne pakkebokser. For Storbritannia, Irland og USA nevner ingen Cainiao-side den lokale transportøren eller gir regler for leveringsforsøk. Etter overleveringen viser sporingssidens knapp «View Contact Information» detaljene til den lokale transportøren når Cainiao har dem.

Cainiaos `Tracking notice` sier at økonomifrakt «ikke inkluderer sporing etter at en pakke er overlevert til et mottakerlands eller en regions transportør.» Spør selgeren om navnet på den transportøren, eller se [hvem som vanligvis leverer pakker fra Kina](guide:tracking-from-china) i ditt land.

Cainiaos `Undelivered` dekker ingen hjemme, en adresse sjåføren ikke fant, eller en levering som er ombooket eller utsatt på din forespørsel; det råder til å be transportøren om ny levering eller hente pakken. `Awaiting Collection` og `First Notification to recipient` betyr også at den venter på deg. Hent den med én gang, råder Cainiao, «ellers kan den bli returnert til avsenderen.»

I Spania, der Cainiao har sitt eget nettverk og oppgir [Ecoscooting](carrier:ecoscooting)s kontaktinformasjon som sin egen, sier Ecoscootings FAQ at de prøver på nytt innen 3 virkedager etter et mislykket forsøk og oppbevarer pakker på sine hentesteder eller i pakkebokser i 14 dager, og sender PIN-koden via e-post eller SMS.

## Cainiao-sporing oppdateres ikke eller pakke borte

**Ingen sporing ennå.** Cainiaos FAQ sier at sporing vanligvis dukker opp innen 11 dager etter avsendelse; hvis ingenting har endret seg etter 12 dager, kan du kontakte selgeren. `Not Found` kan også bety feil nummer eller at transportøren ikke har lagt inn pakken ennå.

**Står fast etter ankomst til landet ditt.** Cainiaos FAQ sier at mottakerlandet vanligvis ikke har sendt oppdateringer, og foreslår å spørre det lokale postkontoret. Feil adresse eller telefonnummer kan også holde den igjen; i tollen ber Cainiao mottakere kontakte tollvesenet. Ved lange opphold, se [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Veldig forsinket eller tapt.** Cainiao ber deg vente til siste lovede leveringsdato. Etter det, for en AliExpress-bestilling, går du til Customer Service (under Help) eller Disputes&Reports på AliExpress. Det er ikke funnet noe reklamasjonsskjema hos Cainiao for mottakere: refusjoner går gjennom AliExpress eller selgeren.

**Levert, men ikke der.** Cainiao anbefaler å kontakte avsenderen eller transportøren. For AliExpress-pakker kan siden spørre «Did you receive it?» og lenke til Help Center. Mer i [levert men ikke mottatt](guide:delivered-not-received).

**Returnert.** `Unclaimed` og `Storage term expired` betyr at ingen hentet den i tide, `Unsuccessful delivery` en uklar adresse eller telefonnummer. Spør selgeren hva som skjer videre.

## Cainiao kundeservice og kontaktnummer

Per 9. oktober 2026 oppgir Cainiaos engelske kontaktside ikke noe telefonnummer. Den gir:

- **E-post**: cainiaoglobalcs@service.cainiao.com, som «Customer Service», uten å si hvem den betjener.
- **AliExpress-bestillinger**: en lenke til AliExpress kundeservice, der Help Center tilbyr en «Online Service» merket 24/7.

Numrene på den kinesiske nettsiden betjener Kina og selgere. Begynn med selgeren eller AliExpress, deretter transportøren som står i sporingen.

I Spania oppgir Ecoscootings FAQ +34 912 15 93 69, gratisnummeret +34 800 00 03 69 og customersupport@ecoscooting.com (hverdager 9:00–18:00, helger 9:00–13:00); Cainiao Españas bedriftsside oppgir det første nummeret, e-posten og samme åpningstider. I Portugal oppgir Ecoscooting +351 300 609 006.

## Spor en Cainiao-pakke med Peek

[Peek](/) viser disse pakkene som «AliExpress / Cainiao». Den gjenkjenner DOFR-, CNFR-, CNG-, AP- og CNBR-numre med én gang; for LP-numre og andre Cainiao-referanser som CNUSUP eller CNMEX spør den Cainiao blant de sannsynlige transportørene. Postforsendelsesnumre som tastes inn alene går til posten, bortsett fra dem som slutter på TY, MI, XX eller GO, der den også spør Cainiao. For andre postforsendelsesnumre limer du inn lenken fra global.cainiao.com med `mailNoList=`, som når Cainiao uansett nummer. Den gjenkjenner ikke lenker fra track.cainiao.com eller AliExpress-bestillinger.

AliExpress gir deg noen ganger den leverende transportørens eget nummer, for eksempel et SDA-nummer for en pakke til Italia, mens Cainiao fremdeles har pakken. For noen av disse formene spør Peek Cainiao ved siden av den transportøren. Hvis begge kjenner det, blir pakken under AliExpress / Cainiao, og den leverende transportørens skanninger legges til historikken så snart den rapporterer pakken.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker den opptil hvert 30. minutt, også når pakken er ute til levering (en time etter en mislykket sjekk); ellers hver time. En manuell oppdatering venter like lenge. Den setter hver skanning på et kart og kan varsle deg om hver skanning, kun viktige trinn eller «Delivery only». Når en annen transportør tar over leveringen, følger Peek tempoet til transportøren som leverer pakken. Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den viser statusen, historikken, stedet for en skanning når Cainiao oppgir et, forventet levering som et intervall av dager når det gis, leveringstiden og den lokale transportørens nummer når Cainiao publiserer det. Den kan ikke kontakte Cainiao eller sende inn en reklamasjon for deg.

## Spørsmål om Cainiao-sporing

### Hvor er Cainiao-pakken min?

Siste sporingslinje viser trinnet, og en by kun når skanningen navngir én. Etter `Received by local delivery company` har en transportør i landet ditt den; hvis økonomisporing stopper der, spør selgeren hvilken.

### Er Cainiao ekte?

Cainiao er Alibabas logistikkonsern, grunnlagt i 2013 og basert i Hangzhou, Kina. AliExpress sender kjøperne sine til Cainiaos sporingsside.

### Hvor lang tid bruker Cainiao på å levere?

Det kommer an på fraktalternativet. Cainiaos løfter til selgere, ikke en dato for din bestilling: Premium tar 5 til 10 kalenderdager til land med høy etterspørsel som Spania, Nederland, Storbritannia og Belgia; Standard 10 til 18 dager til nøkkelland (7 på det raskeste etter henting til Storbritannia, Frankrike eller Tyskland); Economy 20 til 45.

### Hvor lenge oppbevarer Cainiao pakker?

Cainiao oppgir ikke noe antall dager og anbefaler å hente pakken med én gang. I Spania oppgir Ecoscootings FAQ 14 dager på sine hentesteder og i pakkebokser.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – kun Cainiao og AliExpress, eksempelnummer
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – bokstaver og sifre
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – statuser, hentefrist
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – forsinkelser, toll, returer, tvister
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – økonomimelding, kontaktknapp
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, ni land
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Spania, Frankrike, Polen, pakkebokser
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – leveringstider
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-post, AliExpress-lenke
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kinesiske numre
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – eget nettverk i Spania, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – spanske og portugisiske linjer, 3 dager, 14 dager
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek viser, `Shipment cancelled` for en lukket henteordre
:::
