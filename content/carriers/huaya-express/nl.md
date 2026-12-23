---
title: Huaya Express tracking: HYYT-nummers en waar ze stoppen
description: Volg een Huaya Express-pakket (华亚运通) uit Guangzhou: HYYT…GZ-formaat, scanbetekenissen, waarom updates stoppen bij lokale overdracht en contact.
slug: huaya-express-pakket-volgen
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) is een expediteur uit Guangzhou die online bestellingen vanuit China naar het buitenland verzendt. Huaya publiceert geen nummerformaat; de vrachtbrieven die Peek kent bestaan uit `HYYT`, twaalf cijfers en `GZ`: plak het jouwe in het vak hierboven of volg de link 物流跟踪 (logistieke tracking) in het bovenste menu van hyytgz.com. De tracking van Huaya stopt bij `It has been handed over to the service provider.` of na enkele scans van de lokale vervoerder (in de VS soms tot `Delivered`), en noemt die vervoerder of zijn nummer nooit, behalve op een lijn via DHL in Duitsland en een lijn naar Mexico, waar het de scans van DHL en J&T Express overneemt, en op een Zweedse lijn die Early Bird noemt.

## Huaya Express-trackingnummer: hoe het eruitziet

Huaya publiceert geen nummerformaat. De opbouw die Peek kent is HYYT, twaalf cijfers en GZ. Voorbeeldnummers, allemaal verzonnen:

| Nummer | Wat het is |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, twaalf cijfers, GZ: de vorm van een vrachtbrief van Huaya Express. |
| `HYYT00000000017GZ` | Elf cijfers: er is er één verloren gegaan bij het kopiëren. Kopieer het opnieuw uit het bericht van de verkoper. |
| `RR482910576CN` | Een postvolgnummer dat eindigt op CN: [China Post](carrier:china-post) volgt dit, niet Huaya. |

Peek leest het nummer met of zonder spaties, in hoofdletters of kleine letters.

**Het nummer krijgen.** Huaya werkt voor webshops: de startpagina noemt Shopify-winkels, Vova, DHgate (敦煌) en Facebook-verkopers. Het nummer komt dus van de winkel waar je bestelde; heb je het nog niet gekregen, zie [hoe je je trackingnummer vindt](guide:find-tracking-number). De tracker van Huaya accepteert ook het bestelnummer van de winkel, precies overgetypt zoals de winkel het schreef, inclusief streepjes.

**Een trackinglink met een IP-adres.** De tracker van Huaya staat niet op hyytgz.com maar op een numeriek adres via gewoon HTTP. Plak een link ernaar, met `trackIndex.htm`, `documentCode=` en jouw nummer erin, direct in Peek. De link 物流跟踪 onderaan de site opent in plaats daarvan 17TRACK, een trackingdienst.

## Huaya Express-trackingstatussen uitgelegd

De tracker van Huaya heeft een Chinese en een Engelse versie. De scanregels die Peek ervan kent zijn in het Engels, behalve de magazijnontvangst en enkele latere regels over de luchthaven, de vlucht, de douane en de overdracht, die in het Chinees kunnen komen, en één regel uit Zweden, in het Zweeds. In de volgorde waarin een pakket ze krijgt:

| Huaya zegt | Wat het voor jou betekent |
| --- | --- |
| `Shipping Label Created` | Het label van de vervoerder die het in jouw land bezorgt bestaat: alleen bestelgegevens, Huaya heeft het pakket nog niet. |
| `Shipment not yet received or processed` | Ook de regel van de bezorgende vervoerder, doorgestuurd voordat het pakket het inzamelpunt van Huaya bereikt: die vervoerder heeft alleen de bestelgegevens en Huaya heeft het pakket ook nog niet. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya heeft het pakket in zijn magazijn in Guangzhou: de eerste scan in eigen handen. De Chinese regel zegt dat het op het ontvangstpunt is aangekomen. |
| `Package departed from the warehouse` | Het heeft dat magazijn verlaten. |
| `Customs export clearance completed` | Het Chinese vasteland heeft het vrijgegeven voor export. De invoercontrole van jouw land komt later. |
| `Package handed over to airline` | Overgedragen aan de luchtvaartmaatschappij voor het internationale traject. |
| `Shipment Announced` | Huaya heeft de vervoerder ingelicht die het in jouw land zal bezorgen. Die vervoerder heeft het nog niet ontvangen. |
| `Package in transit to destination country` | Onderweg naar jouw land. |
| `Package arrived at destination country` | Het heeft jouw land bereikt. |
| `Customs import clearance completed, awaiting pickup by local carrier` | De douane van jouw land heeft het doorgelaten; de lokale vervoerder moet het nog ophalen. |
| `It has been handed over to the service provider.` | De lokale vervoerder heeft het opgehaald. Huaya noemt noch die vervoerder noch zijn nummer, en de regels die Peek hierna kent zijn scans van een Amerikaanse vervoerder: `Arrived at Origin Hub`, op zijn eerste hub bij luchthaven O'Hare in Chicago, daarna `Departed Origin Hub`, `Arrived at Destination Hub` (de hub het dichtst bij jou), `Departed Destination Hub`, `Arrived At Warehouse`, zijn magazijn vóór de bezorgrit, `Out for Delivery`, de rit zelf ("Out for delivery" in Peek), en `Delivered`, in jouw woonplaats ("Delivered" in Peek). |
| `Din leverans ?r bokad med Early Bird.` | Zweeds voor "Je bezorging is geboekt bij Early Bird": in Zweden bezorgt [Early Bird](carrier:early-bird) het pakket. De tracker van Huaya schrijft de `ä` van `är` als `?`. |

De tijden van Huaya komen zonder tijdzone: het is Peking-tijd, behalve bij de DHL-scans die het overneemt en de scans van de Amerikaanse vervoerder in een Amerikaanse stad, die de tijd van de scanlocatie behouden, en bij de J&T Express-scans die het overneemt op een lijn naar Mexico, die in de tijd van Mexico-Stad staan. Als de tracker niets heeft voor een nummer, herhaalt de kolom 参考号 (referentie) het nummer en blijft de rest van de rij leeg.

## Wie bezorgt Huaya Express-pakketten

Het trackingoverzicht van Huaya noemt geen bezorgbedrijf en geen tweede nummer, behalve DHL in de DHL-scans die het overneemt op een lijn via Duitsland, J&T Express in de scans die het overneemt op een lijn naar Mexico en Early Bird in de Zweedse regel. De website biedt evenmin uitsluitsel: de pagina's voor verkopers spreken elkaar tegen. De pagina voor de Britse lijn eindigt met USPS, en de pagina voor de Australische lijn laat het pakket naar de VS vliegen voor USPS. De vervoerder die jouw pakket bezorgt is degene die de verkoper noemt, dus vraag de verkoper naar die vervoerder en het bijbehorende trackingnummer. Invoerkosten worden behandeld in [pakketten vast bij de douane](guide:customs).

## Huaya Express-pakket komt niet aan of tracking zit vast

**Laatste regel `It has been handed over to the service provider.`** De tracker van Huaya voegt hierna mogelijk niets meer toe: de latere regels die tot nu toe zijn gezien zijn scans van een Amerikaanse vervoerder, van `Arrived at Origin Hub` tot `Delivered`. Het pakket reist nu onder het eigen nummer van de lokale vervoerder: vraag de verkoper naar de vervoerder en dat nummer en volg het daar. Achtergrond in [een pakket uit China volgen](guide:tracking-from-china).

**Wachten na de invoerdouaneregel.** De douane is klaar en het pakket wacht tot de lokale vervoerder het ophaalt. Als er meerdere dagen voorbijgaan zonder overdrachtsregel, meld het dan aan de verkoper. Zie [waarom tracking stopt met bijwerken](guide:tracking-not-updating).

**Geen resultaat.** Peek beschouwt het antwoord van Huaya op een onbekend nummer (hierboven) alsof Huaya de zending wel vermeldt, maar nog zonder scan: Peek blijft controleren en toont "Waiting for Huaya Express", zonder verzoek om het nummer te controleren. Controleer daarom zelf wat je hebt ingetypt aan de hand van het bericht van de verkoper: HYYT, twaalf cijfers, GZ. Klopt het en heeft Huaya nog steeds niets, vraag dan de verkoper te bevestigen dat hij het pakket bij Huaya heeft geboekt.

**Te laat, kwijt of geretourneerd.** De claimvoorwaarden van Huaya zijn geschreven voor de winkels die bij hen boeken, niet voor jou. Vraag de verkoper om een nieuw pakket of een terugbetaling, en als de verkoper niet meer reageert, open een geschil op de marktplaats waar je kocht. Zie [verloren pakketten](guide:lost-parcel), [retour naar afzender](guide:returned-to-sender) en [bezorgd maar niet ontvangen](guide:delivered-not-received).

## Huaya Express contactnummer en klantenservice

Wat hyytgz.com vermeldt, allemaal in het Chinees:

- **Telefoon**: 18039073131, dat de site de servicehotline van het bedrijf noemt (公司服务热线), 19927659392 en, op de contactpagina, 15659593733 (ook op WeChat). Het zijn Chinese mobiele nummers: voeg +86 toe als je van buiten het Chinese vasteland belt. Er worden geen openingstijden of talen genoemd.
- **E-mail**: 2065332407@qq.com, een QQ Mail-adres aangeduid als bedrijfsmail (公司邮箱).
- **Formulier**: de pagina 投诉建议 (klachten en suggesties) vraagt om je naam, mobiele nummer, e-mailadres en bericht.
- **Locatie**: het district Baiyun in Guangzhou (广州市白云区), zoals onderaan de pagina's vermeld.

De pagina's 关于我们 (over ons) en 服务网点 (vestigingen) bevatten niets anders dan een titel, en geen enkele pagina is voor ontvangers geschreven. Begin voor alles over je bestelling bij de winkel.

## Volg een Huaya Express-pakket met Peek

Plak een HYYT…GZ-nummer, of een link naar de tracker van Huaya met dat nummer achter `documentCode=`, en [Peek](/) plaatst het direct onder Huaya Express: in de catalogus van Peek hoort die opbouw alleen bij Huaya. Het bestelnummer van een winkel ziet er niet op een bijzondere manier uit, maar Peek volgt meer dan 5.500 vervoerders: voer de referentie in en kies daarna Huaya Express onder "Change" (华亚运通 of GZHY vinden het ook). Gebruik voor een al toegevoegd pakket "Change carrier". Peek toont daarna ook het nummer waaronder Huaya de bestelling volgt. Peek laat streepjes echter weg, dus zoek een referentie met streepjes op via Huaya's eigen tracker.

Peek haalt zijn updates van Huaya's eigen tracker: elke regel in Huaya's eigen woorden met de plaats wanneer die er is, plus het land van bestemming. De labelregel en `Shipment not yet received or processed` worden getoond als "Label created", de magazijnscan als "Received by carrier", de latere regels hierboven als "In transit", en `Out for Delivery` en `Delivered` van de Amerikaanse vervoerder als "Out for delivery" en "Delivered". Tijden worden omgerekend van Peking naar de tijdzone van jouw apparaat (overgenomen DHL-scans en scans van de Amerikaanse vervoerder in een Amerikaanse stad vanuit de tijd van de scanlocatie, overgenomen J&T Express-scans vanuit de tijd van Mexico-Stad); op peektracker.com en in de iPhone- en Android-apps eindigt de geschiedenis met "Times are in your time zone:" en de naam ervan. Als Huaya's tracker een regel toont waarvan de tijd in Peking nog niet is aangebroken, laat Peek die tot die tijd uit de scans weg. Peek houdt ook een regel achter die volgens het overzicht meer dan twaalf uur vóór het vermelde tijdstip is geschreven, of meer dan zes uur ervoor in dezelfde seconde als zo'n regel: een voorspelling, geen scan. De geschiedenis opent dan met "Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." tot het pakket is bezorgd of geretourneerd, en "Show them" toont deze regels in grijs, elk met "Predicted for" en de dag zolang die nog moet komen, of "Written in advance for" zodra die voorbij is; ze tellen nooit als scan, wijzigen de status niet en sturen geen melding. Is een van die regels een bezorging waarvan de tijd gekomen is, en zegt geen scan dat het pakket bezorgd of geretourneerd is, dan zet Peek onder de status: "Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express." Huaya geeft geen bezorgdatum, dus Peek toont er geen.

Het overzicht van Huaya geeft Peek geen bezorgend bedrijf of nummer om te volgen, dus Peek blijft bij Huaya's tracker, waarvan de geschiedenis stopt bij de overdrachtsregel of bij scans van een Amerikaanse vervoerder erna, soms tot aan de bezorging; alleen op een lijn via DHL in Duitsland of een lijn naar Mexico gaat het verder, met de DHL- of J&T Express-scans die Huaya overneemt. Om de rest te volgen, voeg je het nummer van de lokale vervoerder dat je van de verkoper krijgt toe als tweede pakket.

Peek telt beide douaneregels als onderweg, omdat ze inklaring melden en geen blokkade, maar de Chinese regel `航班落地，清关中` (geland, inklaring bezig) als "At customs". Van Huaya's eigen regels waarschuwt "Important steps" (bezorging, afhaling, douane, gemiste pogingen en retouren) je dus alleen voor die ene, en blijft "Delivery only" stil. Overgenomen scans van DHL en J&T Express en die van de Amerikaanse vervoerder melden net als bij elke andere vervoerder: de bezorgrit en de bezorging ook onder "Delivery only".

## Vragen over Huaya Express-tracking

### Wat is Huaya Express (华亚运通)?

Het is 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), een expediteur uit Guangzhou die verzendt voor Shopify-winkels, Vova, DHgate en Facebook-verkopers. De site vermeldt dat het voornamelijk gebruikmaakt van China Post, eigen lijnen met inbegrepen invoerrechten naar de VS en Europa, lijnen voor gevoelige goederen en de vier grote expresbedrijven.

### Hoe ziet een trackingnummer van Huaya Express eruit?

Huaya publiceert geen nummerformaat; de vrachtbrieven die Peek kent bestaan uit 18 tekens: `HYYT`, twaalf cijfers en `GZ`. Plak het in het vak hierboven in Peek (dat Huaya Express direct herkent) of open de tracker van Huaya via de link 物流跟踪 in het bovenste menu op hyytgz.com.

### Waarom is mijn Huaya-tracking gestopt bij "It has been handed over to the service provider."?

Het traject van Huaya eindigt zodra een lokale vervoerder in jouw land het pakket na de invoerdouane ophaalt. Huaya noemt noch die vervoerder noch zijn nummer, zelfs wanneer het scans van een Amerikaanse vervoerder doorgeeft (soms tot `Delivered`); alleen een lijn via DHL in Duitsland en een lijn naar Mexico, waarvan het de DHL- en J&T Express-scans overneemt, en een Zweedse lijn die Early Bird noemt geven aan wie bezorgt. Vraag de verkoper naar de vervoerder en het nummer.

### Met wie neem ik contact op bij een vermist of vertraagd Huaya Express-pakket?

Neem contact op met de winkel of marktplaats waar je hebt gekocht: de claimvoorwaarden van Huaya zijn geschreven voor verzenders, en hyytgz.com vermeldt alleen Chinese mobiele nummers (`18039073131`, `19927659392`, `15659593733`), een QQ Mail-adres (`2065332407@qq.com`) en een klachtenformulier, allemaal in het Chinees, zonder enige pagina voor ontvangers.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (home)](http://hyytgz.com/) – bedrijfsnaam en logo, bediende winkels, hoofddiensten, de 物流跟踪-links (tracker in het Chinees en Engels, 17TRACK), hotline, bedrijfsmail, Baiyun-adres
- [Huaya Express: 欧洲双清包税小包 (Europa- en VK-lijnen)](http://hyytgz.com/ywfw.php?id=21) – VK-lijnen met Amerikaanse tekst eindigend bij USPS; claimvoorwaarden voor verzenders
- [Huaya Express: 澳大利亚专线小包 (Australië-lijn)](http://hyytgz.com/ywfw.php?id=27) – Australië-lijn gevlogen naar de VS voor USPS; claimvoorwaarden voor verzenders
- [Huaya Express: 投诉建议 (klachten en suggesties)](http://hyytgz.com/message.php) – velden van het formulier
- [Huaya Express: 关于我们 (over ons)](http://hyytgz.com/about.php) – geen inhoud
- [Huaya Express: 服务网点 (vestigingen)](http://hyytgz.com/outlets.php) – geen inhoud
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Engelse bedrijfsnaam, trackeradres en links, HYYT-vorm, scanteksten en betekenissen (van de Amerikaanse vervoerder tot `Delivered`, regel van de bezorgende vervoerder vóór het inzamelpunt), Peking-klok (lokale klok voor overgenomen DHL-scans en scans van de Amerikaanse vervoerder in een Amerikaanse stad, tijd van Mexico-Stad voor overgenomen J&T Express-scans), regels gedateerd na een controle, antwoord bij onbekend nummer, zoeken op referentie, geen bezorgende vervoerder genoemd, wat Peek toont
:::
