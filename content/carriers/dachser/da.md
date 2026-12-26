---
title: Dachser-sporing i Spanien og Portugal: link og statusser
description: Spor en Dachser-levering i Spanien eller Portugal: hvorfor det fulde sporingslink er vigtigt, statussernes betydning, leveringsaftaler og kontakt.
slug: dachser-sporing
published: 2026-11-29
updated: 2026-12-27
---

Dachser er en tysk logistikkoncern, hvis spanske og portugisiske selskaber transporterer fragt og paller — hovedsageligt mellem virksomheder — samt leverer store varer til private for butikker, der bestiller tjenesten targo on-site. For at spore en levering i Spanien eller Portugal skal du åbne sporingslinket i den e-mail eller besked, du har modtaget om leveringen: det fører til Dachsers side Customer Iberia. Hvis du indsætter hele linket i feltet ovenfor, virker det også.

## Dachser-sporingsnummer og sporingslink

Dachser offentliggør intet fast format for sine numre. Siden Customer Iberia viser et forsendelsesnummer, "N.º Expedición", samt et "N.º Único" ("Unique Number" på engelsk), som er det nummer, der står i sporingslinket. Dachsers sider siger, at der kan oprettes et sporingslink for hver forsendelse og deles med kunden; de oplyser ikke, hvordan det når frem til dig. Ingen besked? Spørg butikken, og se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) (på engelsk).

Det er linket, der tæller. Det ser således ud (nummer og nøgle er opdigtede):

`https://customeriberia.dachser.com/customerarea/utilidades/seguimiento-publico/detalle?numeroUnico=00000000000&hash=EXAMPLE123`

Ud over nummeret indeholder det en adgangsnøgle: `hash=`, eller `clave=` sammen med en ottecifret `fecha=`. Uden nøglen viser siden ingenting. Kopiér hele linket nøjagtigt, som det står.

Indtastet alene ligner et Dachser-nummer mange andre transportørers numre (cifrene er opdigtede):

| Nummer | Hvad en sporingstjeneste tror det er |
| --- | --- |
| `4829105736` | 10 cifre: [DHL](carrier:dhl), Mondial Relay og andre. |
| `48291057362` | 11 cifre: GLS og andre. |
| `482910573621` | 12 cifre: MRW, BRT og andre. |
| `4829105736214` | 13 cifre: Delhivery og andre. |
| `19999999999980` | 14 cifre: SEUR, DPD og andre. |

Hvis din besked nævner Dachser, så stol på det frem for længden på nummeret.

## Betydningen af Dachsers sporingsstatusser

Siden Customer Iberia har etiketter på spansk, portugisisk, engelsk og fransk, men teksten for hver hændelse kommer fra Dachsers system for den pågældende forsendelse. Historiktabellen hedder "Delivery Exceptions Historical" på engelsk ("Historial de Incidencias" på spansk), selv om den viser alle hændelser og ikke kun problemer.

Knappen "Track & Trace" på `dachser.es` og `dachser.pt` åbner et andet værktøj, koncernens shipmentpointer. Dachsers hjælp forklarer statusserne med disse engelske formuleringer; siden fra dit link kan formulere hændelserne anderledes:

| Dachsers formulering | Hvad det betyder for dig |
| --- | --- |
| `The shipment has no status yet.` | [Label created](guide:tracking-statuses) (på engelsk): Dachser har oplysningerne, men endnu ikke godset. |
| `The shipment is in handling.` | Forsendelsen er på en Dachser-terminal til sortering og omlastning. |
| `The shipment is in main carriage.` | Den er på langdistancestrækningen mellem terminaler. |
| `The shipment is under delivery in short distance traffic.` | Den er ude med den lokale distributionsbil. |
| `The shipment is not yet in delivery or could not be successfully delivered.` | Den holdes tilbage, eller en levering mislykkedes. |
| `The shipment has been delivered.` | Leveret. |
| `The shipment has been booked out (e.g., cancellation).` | Annulleret. |

De forvirrende statusser:

- "In handling" betyder en Dachser-terminal, ikke et andet firma.
- "Main carriage" er hovedtransporten mellem afsender- og leveringsterminalen.
- "Not yet in delivery or could not be successfully delivered" dækker flere tilfælde. Dachsers spanske hjælp giver tre eksempler: modtageren bad om at blive varslet før levering, varerne blev afvist, eller adressen var forkert. Kontrollér, at butikken har dit rigtige telefonnummer og din rigtige adresse.
- "Booked out" betyder annulleret, ikke indbooket.

## Dachser-levering: aftaler og mislykkede leveringer

**Tidsaftaler.** Dachsers spanske vilkår oplyser, at leveringer med targo on-site ikke har et fast leveringstidspunkt og normalt aftales telefonisk med modtageren, så forvent et opkald. Dachser beskriver targo on-site som levering efter aftale ved kantstenen om formiddagen eller eftermiddagen. Med targo on-site plus bæres varerne ind til det sted, hvor du skal bruge dem, og i nogle lande er aften- eller lørdagslevering mulig. Med targo on-site fix aftaler du en leveringsdato med butikken, når du bestiller.

**Valg af dato.** Nogle forsendelsers sider kan vise knappen "Arrange date.", hvor du kan vælge "Delivery date" og "Time range" samt bekræfte. Ser du ikke knappen, så vent på opkaldet fra Dachser eller spørg butikken.

**Dage og tider.** Dachser har ingen pligt til at levere på søndage eller helligdage. Lørdagslevering er kun mulig med tjenesterne targospeed 10 og targofix 10 efter aftale med Dachser-afdelingen. Leveringstiderne er kun vejledende: de regnes fra arbejdsdagen efter afhentning, uden weekender og helligdage.

**Ingen pakkeshops eller pakkebokse.** Dachsers spanske og portugisiske sider nævner ingen til modtagere, og heller intet afhentningskort, antal forsøg eller opbevaringstid.

**Mislykket levering.** I Dachsers spanske og portugisiske vilkår er en levering, der mislykkes fordi ingen var hjemme, adressen var forkert eller ufuldstændig, eller varerne blev afvist, afsenderens ansvar, og afsenderen betaler omkostningerne. Et andet leveringsforsøg er en betalt tillægsydelse for afsenderen. Giv derfor butikken besked hurtigt, hvis du missede leveringen.

## Dachser-levering forsinket, beskadiget eller bortkommet

Du har købt hos butikken, og butikken eller afsenderen har kontrakten med Dachser, så kontakt dem først ved forsinkelser, tab og refusion.

**Ingen opdatering.** Tjek for ubesvarede opkald fra Dachser, og se derefter [sporing der ikke opdaterer](guide:tracking-not-updating) (på engelsk).

**Skade.** Dachsers vilkår kræver, at tab eller skade beskrives skriftligt ved overleveringen, så se varerne efter, inden chaufføren kører, og notér eventuelle skader på fragtdokumenterne. Disse frister gælder i kontrakten mellem Dachser og kunden i både Spanien og Portugal:

- **Skjult skade:** ved indenrigstransport inden for 7 kalenderdage fra levering i Spanien og inden for 8 dage uden søndage og helligdage i Portugal; ved international transport 7 dage uden søndage og helligdage.
- **Forsinkelse:** skriftligt forbehold; ved indenrigstransport inden for 21 dage fra dagen efter levering i Spanien og hurtigst muligt efter levering i Portugal; ved international transport inden for 21 dage efter, at varerne er stillet til rådighed.

Gem varerne i den originale emballage, så Dachser kan se dem, og giv butikken besked samme dag.

**Leveret, men ikke der.** Bed butikken kontrollere leveringsbeviset, og se [leveret men ikke modtaget](guide:delivered-not-received) (på engelsk).

## Dachser-kontaktnummer og kundeservice

Dachser opgiver intet telefonnummer til modtagere. Som anført på de spanske og portugisiske sider:

- **Spanien:** DACHSER Spain, S.A., Zubieta (Guipúzcoa): `+34 916 60 65 78`, `dachser-spain.iberia@dachser.com`. Ingen åbningstider eller opkaldspriser er oplyst.
- **Portugal:** DACHSER Portugal, Vila do Conde: `+351 221 210 500` (nationalt fastnetopkald), samme e-mailadresse. Ingen åbningstider er oplyst.
- **Formularer og afdelinger:** `dachser.es` og `dachser.pt` har hver en kontaktformular, og `dachser.es` har en afdelingsoversigt.
- **Tvister i Portugal:** ifølge `dachser.pt` kan forbrugere gå til et af de klageorganer (RAL), som forbrugerportalen `www.consumidor.pt` oplister.
- **Tyskland:** DACHSER SE, Kempten: `+49 831 5916 0`, `info@dachser.com`.

## Spor en Dachser-levering med Peek

[Peek](/) kan selv slå det 20-cifrede nummer på en Dachser-label op (SSCC, der starter med `00`). Dachsers andre numre kan Peek ikke genkende ud fra cifrene alene eller slå op uden nøglen, så indsæt det fulde link fra din besked: Peek genkender det som Dachser og gemmer det. Hvis du tastede nummeret, så tryk på "Change", vælg Dachser og indsæt linket i feltet "Complete tracking link". Et link med en anden adresse, manglende nøgle, ukendt parameter eller et andet nummer afvises; uden link viser Peek "Use the complete tracking link from your shipping email."

Med labelnummeret læser Peek Dachsers shipmentpointer, som dækker Dachsers europæiske netværk, men kun viser den seneste status med terminalen. Med linket læser Peek siden Customer Iberia, som dækker leveringer i Spanien og Portugal, og viser status, historik og forventet leveringsdag, indtil pakken er ude til levering. Hvert trin vises med Peeks egne ord, såsom `Shipment information received`, `Shipment accepted`, `Shipment arrived at a Dachser facility`, `Out for delivery`, `Delivery appointment updated` eller `Delivered`. Tidspunkter læses i den tidszone, Dachser oplyser, ellers som Madrid-tid, og vises i din enheds tidszone. Siden Customer Iberia oplyser ingen steder, så der er sjældent noget at sætte på kortet.

Mens Dachsers sporing svarer, tjekker Peek op til hvert 10. minut, mens du har pakken åben, eller med notifikationer tændt, hvis levering forventes i dag. Fra kl. 06.00 i transportørens tidszone på den dag, forsendelsen er ude til levering, kan tjek køre hvert 2. minut med pakken åben eller notifikationer tændt. Ellers tjekkes én gang i timen. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Når kun en sporingstjeneste svarer, tjekker Peek én gang i timen, hver 3. time når seneste skanning er et døgn gammel, eller op til hvert 15. minut på den dag, forsendelsen er ude til levering, med pakken åben eller notifikationer tændt. Ved tjek direkte hos transportøren tjekker Peek én gang i timen efter to dage uden nyt (12 timer, mens forsendelsen stadig viser "Label created" eller "Received by carrier"), og hver 6. time efter syv dage uden nyt på "Label created". Når forsendelsens notifikationer er slået fra, og ingen har åbnet Peek eller forsendelsens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Peek kan give dig besked ved hver skanning, ved vigtige trin eller kun på leveringsdagen. En ukendt forsendelse eller et ugyldigt link kan vises som ikke fundet eller som et mislykket tjek.

## Spørgsmål om Dachser-sporing

### Hvor har Dachser hovedsæde?

I Kempten i Tyskland: DACHSER SE er en familieejet koncern grundlagt af Thomas Dachser i 1930. DACHSER Spain, S.A. har hjemsted i Zubieta (Guipúzcoa), og DACHSER Portugal ligger i Vila do Conde.

### Leverer Dachser til private adresser?

Ja, når butikken bestiller det: targo on-site leverer til privatkunder efter aftale ved kantstenen om formiddagen eller eftermiddagen. Levering ind til det sted, hvor du skal bruge varerne, er targo on-site plus, som butikken vælger.

### Kan jeg ændre en Dachser-leveringsdato?

Nogle gange. Hvis siden Customer Iberia viser knappen "Arrange date.", kan du vælge en dato og et tidsrum der; ellers tag imod Dachsers opkald eller spørg butikken.

:::sources
- [DACHSER Spain: Condiciones generales European Logistics](https://www.dachser.es/es/aviso-legal/terminos-y-condiciones-generales) – telefoniske aftaler, søndage, lørdage, vejledende tider, omkostninger ved mislykket levering, tillæg, reklamationer
- [DACHSER Portugal: Condições gerais de transporte](https://www.dachser.pt/pt/informacao-legal/termos-e-condicoes) – vejledende tider, omkostninger ved mislykket levering, tillæg, reklamationer
- [DACHSER Spain: targo on-site fix permite fijar una fecha de entrega al realizar un pedido](https://www.dachser.es/es/news-and-media/newsroom/dachser-amplia-su-cartera-de-servicios-para-entregas-b2c) – targo on-site, kantsten, plus, fix
- [DACHSER Portugal: DACHSER disponibiliza serviço entargo em Portugal e Espanha](https://www.dachser.pt/pt/news-media/newsroom/dachser-disponibiliza-servico-entargo-em-portugal-e-espanha) – levering efter aftale, formiddag og eftermiddag
- [DACHSER Spain: eLogistics](https://www.dachser.es/es/servicios/soluciones-digitales-para-la-logistica/dachser-elogistics) – sporingslink delt med kunder
- [DACHSER Spain: Información legal](https://www.dachser.es/es/aviso-legal/informacion-legal) – selskab, Zubieta, telefon, e-mail, DACHSER SE
- [DACHSER Portugal: Aviso legal](https://www.dachser.pt/pt/informacao-legal/aviso-legal) – selskab, Vila do Conde, telefon, e-mail
- [DACHSER Spain: Contacto](https://www.dachser.es/es/contacto) – kontaktformular
- [DACHSER Portugal: Contacto](https://www.dachser.pt/pt/contacto) – kontaktformular
- [DACHSER Spain: Home](https://www.dachser.es/es/) – Track & Trace åbner shipmentpointer
- [DACHSER Portugal: Home](https://www.dachser.pt/pt/) – Track & Trace
- [Dachser Customer Iberia: public shipment page](https://customeriberia.dachser.com/customerarea/utilidades/seguimiento-publico/detalle) – siden som linket åbner
- [Dachser Customer Iberia: English page texts](https://customeriberia.dachser.com/customerarea/assets/i18n/common/en.json) – søgenøgler, historiktabel, Arrange delivery date
- [Dachser Customer Iberia: Spanish page texts](https://customeriberia.dachser.com/customerarea/assets/i18n/common/es.json) – N.º Único, Historial de Incidencias
- [Dachser: shipmentpointer help (English)](https://elogistics.dachser.com/help/en/shp.html) – engelske statustekster
- [Dachser: shipmentpointer, ayuda](https://elogistics.dachser.com/help/es/shp.html) – statuseksempler, sporingslink
- [Dachser: Company history](https://www.dachser.com/en/about-us/corporate-dachser/company-history) – Kempten, 1930, familieejet
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek læser og viser
:::
