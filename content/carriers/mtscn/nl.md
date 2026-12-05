---
title: Meiteshun pakket volgen: AMTS-nummers, scans en hulp
description: Volg een pakket van Meiteshun Logistics (MTSCN / 美特顺) uit Shenzhen: AMTS…FS-nummers, vooruitgeschreven scans, bezorging en contact.
slug: meiteshun-pakket-volgen
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) is een grensoverschrijdende expediteur in Shenzhen, China, waarvan de vrachtbriefnummers bestaan uit `AMTS`, negen cijfers en `FS`. Plak je `AMTS…FS`-nummer in het vak hierboven om je bestelling te volgen en vooruitgeschreven stappen weg te filteren: de tracker van Meiteshun schrijft de volledige tijdlijn van een pakket — inclusief `Delivered` — al bij het aanmaken van de bestelling, waardoor een regel met `Delivered` op die pagina op zichzelf niet bewijst dat je pakket is aangekomen.

## Meiteshun-trackingnummer: hoe het eruitziet

De vrachtbriefnummers van Meiteshun zijn AMTS, negen cijfers en FS. Met verzonnen cijfers:

| Nummer | Wat het is |
| --- | --- |
| `AMTS000000017FS` | AMTS, negen cijfers en FS: een vrachtbriefnummer van Meiteshun. |
| `AMTS00000001FS` | Maar acht cijfers: niet het formaat van Meiteshun. Controleer of er een cijfer ontbreekt. |
| `RR482910576CN` | Twee letters, negen cijfers en CN: een nummer van [China Post](carrier:china-post), niet van Meiteshun. |

Kleine letters en spaties maken niet uit wanneer je het nummer in Peek plakt.

**Waar je het vindt.** De verkoper boekt het pakket bij Meiteshun en geeft het nummer door. Kun je het niet vinden, zie dan [hoe je een trackingnummer vindt](guide:find-tracking-number).

**Een referentie van de winkel.** De tracker van Meiteshun vindt een bestelling ook op de eigen referentie van de verkoper, precies ingevoerd zoals opgegeven inclusief streepjes, en toont dan het AMTS-nummer.

**Een link met cijfers in plaats van een naam.** De tracker van Meiteshun draait op een kaal serveradres over gewoon HTTP, niet op een webdomein. Een link ernaartoe heeft dat numerieke adres op de plek van een sitenaam en bevat `trackIndex.htm`, `documentCode=` en je nummer of referentie: je kunt hem precies zo in Peek plakken.

## Trackingstatussen van Meiteshun uitgelegd

Elke Meiteshun-bestelling volgt hetzelfde draaiboek, en de meeste stappen zijn vooruitgeschreven (zie hieronder). De formuleringen in de volgorde waarin het draaiboek loopt, met wat Peek toont zolang elke stap de nieuwste is:

| Meiteshun zegt | Wat het voor jou betekent | Peek toont |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | De eerste stap: ophaling door Meiteshun in Shenzhen. | "Received by carrier" |
| `item inbound in sorting center` | In een sorteercentrum, met de plaats `ShenZhen`. | "In transit" |
| `item outbound in sorting center` | Vertrek uit dat sorteercentrum. | "In transit" |
| `Arriving at the terminal` | Op een luchthaventerminal, met de plaats `Hong Kong`. | "In transit" |
| `Leaving the terminal, the airline will take off` | De vlucht vertrekt uit Hongkong. | "In transit" |
| `Arriving at the destination country` | Geland in jouw land, aangeduid met de tweelettercode (`US` voor de Verenigde Staten). | "In transit" |
| `Customs clearanceisin progress` | Invoerdouane in jouw land. De ontbrekende spaties komen van Meiteshun. | "At customs" |
| `Customs clearance completed` | Door de douane en weer onderweg. | "In transit" |
| `Arriving at the mail processing center` | In een verwerkingscentrum in jouw land. | "In transit" |
| `Arrive at the sorting and distribution center` | In een sorteercentrum bij jou in de buurt, met je plaats of regio. | "In transit" |
| `package is on the way` | De stap vóór de bezorging. Het betekent niet dat het pakket onderweg is met de bezorger. | "In transit" |
| `Delivered` | De laatste stap van het draaiboek (zie hieronder). | "Delivered", tenzij Peek de stap achterhoudt (zie hieronder) |

Voor een bestelling zonder stappen schrijft het platform op zichzelf `货物电子信息已经收到`: "de elektronische gegevens van de goederen zijn ontvangen". De verkoper heeft de bestelling aangemaakt, maar niemand heeft het pakket gescand; Peek toont de regel in het Chinees, onder "Label created".

De plaats van een stap staat vóór een komma aan het begin, en stappen in jouw land voegen je plaats of regio en postcode toe na de tekst. Elke tijd staat op de klok van Peking, ook voor stappen in jouw land: een stap om 21:00 op de tracker van Meiteshun is de middag in Londen en de ochtend in New York.

**Stappen die vooruit zijn geschreven.** Meiteshun draait zijn tracking op een eigen tracker op Hualei (华磊), een expediteursplatform dat ook andere Chinese expediteurs zoals [Pengyou](carrier:pengyou) gebruiken. Bij Meiteshun worden alle stappen van een bestelling al geschreven op het moment dat de bestelling wordt aangemaakt, elk met de geplande tijd, van ophaling tot `Delivered`. Het is een prognose, geen reeks scans van je pakket: de stappen geven aan waar het pakket op een bepaalde datum gepland stond te zijn. Trackingdiensten die het overzicht van Meiteshun overnemen tonen dezelfde stappen.

## Wie bezorgt pakketten van Meiteshun

De stappen van Meiteshun in jouw land noemen het bedrijf dat daar bezorgt niet. De dienstnaam op de gegevens is MTS全球小包, MTS global small parcel. Op de trackingpagina van Meiteshun kan een nummer onder 渠道转单号 (overdrachtsnummer), of onder 跟踪号码 (trackingnummer) als het niet je AMTS-nummer is, van het bezorgende bedrijf zijn: voeg het toe aan Peek als een apart pakket.

Peek vond geen bezorgtijden van Meiteshun en geen regels voor bezorgpogingen, afhaalpunten of hoe lang een pakket wordt bewaard. Vraag de verkoper welk bedrijf je bestelling bezorgt en om het bijbehorende nummer: de tracking en regels van dat bedrijf tellen. Als je wordt gevraagd invoerkosten te betalen — die in de EU nu een afhandelingsvergoeding van €2 per soort product omvatten, ongeacht de waarde van het pakket (van toepassing sinds 1 november 2026) — zie dan [pakketten bij de douane](guide:customs).

## Meiteshun-pakket komt niet aan of tracking staat stil

**"Delivered", maar er is niets gekomen.** De stap kan de prognose uit het draaiboek zijn, geen echte scan. Laat de verkoper weten dat het pakket niet is aangekomen en vraag om het nummer van het bezorgende bedrijf. Meer in [bezorgd maar niet ontvangen](guide:delivered-not-received).

**Elke stap op tijd, maar geen pakket.** De stappen zijn geschreven toen de bestelling werd aangemaakt; ze tonen dus het schema, niet waar het pakket is. Ga uit van de bezorgschatting die de winkel gaf en vraag de verkoper zodra die is verstreken.

**Blijft hangen in Shenzhen in Peek.** Als Peek alleen de eerste stappen in Shenzhen toont terwijl een trackinglink van de verkoper er meer laat zien, zijn de stappen die bij Peek ontbreken vooruitgeschreven of gedateerd na de controle van Peek (zie hieronder). Een vooruitgeschreven stap telt nooit als scan: hij verandert geen status of verwachte datum en stuurt geen melding. Zolang het pakket niet bezorgd of teruggestuurd is, opent Peek de trackinggeschiedenis met "Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." en zet de achtergehouden stappen grijs weergegeven onder "Show them", elk met "Predicted for" en de bijbehorende dag zolang die nog moet komen, of "Written in advance for" zodra die voorbij is. Is een van die stappen een bezorging waarvan de tijd gekomen is, en zegt geen scan dat het pakket bezorgd of teruggestuurd is, dan zet Peek onder de status: "Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Kijk op de trackingpagina van Meiteshun of daar het bedrijf staat dat in jouw land bezorgt en zijn trackingnummer; staat er niets, vraag dan de verkoper. Meer in [waarom tracking stopt met bijwerken](guide:tracking-not-updating) en [een pakket uit China volgen](guide:tracking-from-china).

**Niets gevonden.** Voor een nummer dat de tracker van Meiteshun niet kent, toont hij het nummer als referentie met alle andere velden leeg. Peek beschouwt dat antwoord als niet gevonden: het toont "Waiting for Meiteshun Logistics" en twee dagen later "Check the tracking number". Controleer het nummer bij de verkoper.

**Kwijt, beschadigd of teruggestuurd.** De verkoper heeft het pakket bij Meiteshun geboekt, dus vraag de verkoper of de marktplaats om terugbetaling of een nieuw pakket. Zie [verloren pakketten](guide:lost-parcel) en [terug naar afzender](guide:returned-to-sender).

## Contactnummer en klantenservice van Meiteshun

Vraag voor alles rond je bestelling eerst de verkoper: die boekte het pakket bij Meiteshun. Reageert de verkoper niet, neem dan contact op met de marktplaats. Helpt geen van beide, dan vermeldt de pagina van 17TRACK over Meiteshun een e-mailadres, szmeiteshun@163.com, de website mtswl.com.cn en een kantoor in het district Longgang in Shenzhen, maar geen telefoonnummer (zoals gelezen op 10 november 2026): schrijf met je AMTS-nummer en de naam van de verkoper.

## Een Meiteshun-pakket volgen met Peek

[Peek](/) herkent een Meiteshun-nummer aan de vorm: AMTS, negen cijfers en FS, een vorm die geen andere vervoerder in de catalogus gebruikt. Een link naar de tracker van Meiteshun met `documentCode=` en het nummer of de referentie van de verkoper kan ook worden geplakt. Voor een referentie van 22 tekens die begint met `N20` (datum, tijd en zeven cijfers) vraagt Peek rechtstreeks aan Meiteshun en kiest het deze vervoerder wanneer Meiteshun de referentie kent. Andere referenties van verkopers herkent Peek niet aan de vorm: plak ze toch, want Peek volgt meer dan 5.500 vervoerders, druk daarna op "Change" en kies Meiteshun Logistics (typen op 美特顺 of MTSCN vindt hem ook), of gebruik "Change carrier" bij een pakket dat je al hebt toegevoegd. Peek toont dan ook het AMTS-nummer van de bestelling. Peek haalt echter streepjes weg, zowel getypt als in een link, dus zoek een referentie met streepjes op via de eigen tracker van Meiteshun.

Peek leest de eigen tracker van Meiteshun en toont de status, elke scan met plaatsnaam en het bestemmingsland. Scans worden getoond zoals Meiteshun ze schrijft: `Customs clearanceisin progress` telt als douane en `package is on the way` als onderweg, niet als uit voor bezorging. Peek behoudt je plaatsnaam uit de stappen in jouw land en laat de postcode weg. Scantijden worden als Pekingtijd gelezen en getoond in de tijdzone van je apparaat. Peek laat namen, adres, gewicht, kosten, handtekening en afleverbewijs die het overzicht van Meiteshun kan bevatten weg, en toont geen verwachte bezorgdatum: Meiteshun geeft er geen.

Peek houdt elke stap achter die meer dan twaalf uur vóór het vermelde tijdstip is geschreven, en elke stap met een tijdstip na het moment van controle volgens Pekingtijd. Het gaat af op de bewaarde stappen, niet op de samenvattende status van het overzicht. Wanneer het hele draaiboek van een bestelling bij aanmaak is geschreven, bewaart Peek alleen stappen gedateerd vóór dat moment of tot zes uur daarna, zodat de toen geschreven `Delivered` wordt achtergehouden. Wanneer Peek de pagina `trackIndex.htm` moet lezen omdat de opzoeking van de tracker geen stappen voor het nummer oplevert, houdt het elke `Delivered` daar achter: die pagina laat niet zien wanneer een stap is geschreven. Een bestelling waarvan alle stappen worden achtergehouden heeft in Peek nog geen trackinggeschiedenis en toont "Waiting for Meiteshun Logistics", zonder verzoek het nummer te controleren: Peek rekent vooruitgeschreven stappen mee als teken dat Meiteshun de bestelling kent, net als een zending die Meiteshun al noemt zonder scan, en blijft de tracker van Meiteshun vragen. Of Peek nu een deel van de stappen achterhoudt of allemaal, het zet ook kopieën van die stappen door trackingdiensten opzij.

Peek volgt het pakket op de tracker van Meiteshun. De gegevens van Meiteshun noemen nooit de vervoerder die in het buitenland bezorgt, dus Peek doet geen overdracht: voeg het nummer van de bezorgende vervoerder van de verkoper als apart pakket toe.

Zolang je het pakket open hebt, of op de dag van bezorging met meldingen aan, controleert Peek tot eens per 10 minuten, en tot eens per 2 minuten op de dag dat een pakket uit voor bezorging gaat (vanaf 6:00 lokale tijd of, als de vervoerder een tijdvak geeft, vanaf een half uur vóór het begint), zolang de eigen tracker van Meiteshun antwoordt — al levert geen bekende Meiteshun-stap die status op. Anders controleert het elk uur. Via trackingdiensten is dat elk uur, elke 3 uur na een stille dag en tot eens per 15 minuten op de dag van bezorging onder dezelfde voorwaarde. Na twee dagen zonder iets nieuws (of 12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert het elk uur, wat een bestelling waarvan het hele draaiboek bij aanmaak is geschreven snel bereikt, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Peek kan je een melding sturen voor elke scan, alleen belangrijke stappen of "Delivery only", en kan niet namens jou contact opnemen met Meiteshun of de verkoper.

## Vragen over Meiteshun-tracking

### Wat is Meiteshun Logistics (MTSCN / 美特顺)?

Het is 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), een expediteur in Shenzhen, China. De vrachtbriefnummers bestaan uit `AMTS`, negen cijfers en `FS`, en de gegevens vermelden de dienstnaam MTS全球小包.

### Komt een AMTS…FS-trackingnummer van China Post?

Nee. `AMTS`, negen cijfers en `FS` is het formaat van Meiteshun (acht cijfers betekent een ontbrekend cijfer). De internationale nummers van China Post bestaan uit twee letters, negen cijfers en `CN`.

### Waarom zegt Meiteshun "Delivered" terwijl mijn pakket niet is aangekomen?

De Hualei-tracker van Meiteshun schrijft een volledige geplande tijdlijn — inclusief bezorging — zodra de bestelling wordt aangemaakt. Peek houdt die voorspelde stappen achter zodat ze geen valse meldingen veroorzaken; laat de verkoper weten dat het pakket niet is aangekomen en vraag om het nummer van de lokale vervoerder.

### Wie bezorgt Meiteshun-pakketten (MTSCN) in mijn land?

De stappen van Meiteshun noemen nooit het lokale bezorgbedrijf. Kijk op de trackingpagina van Meiteshun onder 渠道转单号 (overdrachtsnummer) of 跟踪号码 voor een tweede trackingnummer, of vraag de verkoper welk bedrijf lokaal bezorgt en voeg dat nummer toe aan Peek.

### Hoe neem ik contact op met Meiteshun Logistics over een vermist pakket?

Begin bij de verkoper (of de marktplaats), want de verkoper boekte de zending. Reageert geen van beide, dan noemt 17TRACK szmeiteshun@163.com en de website mtswl.com.cn (kantoor in Shenzhen Longgang, geen telefoonnummer); vermeld je `AMTS`-nummer en de naam van de verkoper.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-mailadres, website en kantoor in Shenzhen vermeld voor Meiteshun, geen telefoonnummer
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 afhandelingsvergoeding van de Unie vanaf 1 november 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 per soort product op afstand verkocht, ongeacht de waarde, geteld per aangifteregel (één per soort product) net als het recht van €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – bedrijfsnaam, Hualei-platform, vorm van AMTS-nummers, de tracker en links, zoeken op referentie, het draaiboek en de formuleringen, plaatsen en Pekingtijd, vooruitgeschreven stappen, antwoord voor onbekend nummer, Chinese regel van het platform, dienstnaam, geen bezorgbedrijf in de stappen, kolommen voor overdrachts- en trackingnummer op de trackingpagina, wat Peek toont, achterhoudt en weglaat
:::
