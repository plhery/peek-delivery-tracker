---
title: Yusuda pakket volgen: SYD…YQ-codes, looptijd en bezorging
description: Volg een Yusuda-pakket uit China naar Nederland: SYD…YQ- en XM-nummers, richttijden, EU-douane, vooraf geschreven stappen en contactgegevens.
slug: yusuda-pakket-volgen
published: 2026-12-22
updated: 2026-12-22
---

Yusuda — officieel Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`, ook bekend als YUSUDA Global Logistics en `裕速达`) — is een expediteur in Guangzhou (China). Het bedrijf vervoert e-commercepakketten vanuit Zuid-China naar Europa (waaronder Nederland, Duitsland, Frankrijk, Italië, Spanje en het Verenigd Koninkrijk), de Verenigde Staten en Canada, en draagt ze na invoerinklaring over aan een lokale bezorger. Plak je `SYD…YQ`-nummer of `XM`-referentie hierboven, of vul de code in op de startpagina van Yusuda (`www.ysdhy.cn`). Nog geen code? Zie [how to find a tracking number](guide:find-tracking-number) (in het Engels).

## Hoe een Yusuda-trackingnummer eruitziet

Yusuda's eigen verzendnummers tellen 15 tekens: `SYD`, tien cijfers en `YQ`. Daarnaast gebruikt Yusuda `XM`-referenties van 13 tekens: `XM`, één cijfer, vier letters of cijfers met minstens één letter, en zes cijfers.

| Formaat | Verzonnen voorbeeld | Wat het is |
| --- | --- | --- |
| `SYD` + 10 cijfers + `YQ` | `SYD4829173605YQ` | Internationaal Yusuda-verzendnummer van 15 tekens; Peek herkent Yusuda meteen. |
| `XM` + 1 cijfer + 4 letters/cijfers (minstens één letter) + 6 cijfers | `XM4A9K2738194` | Yusuda-referentie van 13 tekens; Peek vraagt Yusuda (of ook Fermopoint als het zesde en zevende teken beide letters zijn). |
| `SYD` + 9 cijfers + `YQ` | `SYD482917360YQ` | Te kort: er ontbreekt een cijfer tussen `SYD` en `YQ`. |

Peek verwijdert spaties, punten en streepjes vóór het controleren. Bestaan de vier tekens na `XM` en het eerste cijfer alleen uit cijfers (`XM41234738194`, verzonnen), dan vraagt Peek [La Poste / Colissimo](carrier:la-poste) (in het Engels) in plaats van Yusuda. Kiest de verkoper een postkanaal via Yusuda — China Post EUB, EMS of E-Express — dan krijg je een 13-tekens postnummer dat eindigt op `CN`, van [China Post](carrier:china-post) of [EMS](carrier:ems) (in het Engels). Na invoerinklaring gaat een `SYD…YQ`-pakket met een tweede nummer over naar een lokale vervoerder. Meer over codes: [tracking number formats](guide:tracking-number-formats) (in het Engels).

## Wat de statussen van een Yusuda-pakket betekenen

Yusuda verzorgt afhaling in Guangzhou, wegen en sorteren in het magazijn, uitvoeraangifte, luchtvracht, invoerinklaring en overdracht aan een lokale bezorgpartner. Yusuda publiceert geen lijst van eigen scanteksten; omdat de Peek-interface Engelstalig is, ordent Peek de scans in deze fasen:

| Fase in Peek | Wat er gebeurt |
| --- | --- |
| "Label created" | Zending aangemeld; Yusuda heeft het pakket nog niet gescand in het magazijn in Guangzhou. |
| "Received by carrier" | Ingeboekt, gewogen en gesorteerd in het vertrekmagazijn van Yusuda. |
| "In transit" | Uitgeklaard, onderweg per vliegtuig of tussen sorteercentra in het land van bestemming. |
| "At customs" | Bij de douane in het land van bestemming voor aangifte, btw of rechten. |
| "Out for delivery" | Mee met de lokale koerier voor bezorging aan de deur. |
| "Ready for pickup" | Klaar bij een postkantoor, afhaalpunt of kluisje van de lokale vervoerder. |
| "Delivery attempted" | De lokale bezorger kon het pakket niet afleveren. |
| "Needs attention" | Een uitzondering, adresprobleem of douaneblokkade vraagt om actie. |
| "Delivered" | Afgeleverd door het lokale bezorgnetwerk. |
| "Returned to sender" | Onderweg terug naar de afzender nadat bezorging of inklaring mislukte. |

**Vooraf geschreven stappen.** De tracker van Yusuda draait op hetzelfde platform als [GZYL](carrier:gzyl), waar de hele route — inclusief `Delivered` — al voor vertrek klaar kan staan. Dat zijn geplande regels, geen echte scans: zelfs een vooraf geschreven `Delivered` bewijst niet dat het pakket is bezorgd. Peek houdt die regels los van echte scans zodat ze de status niet wijzigen en geen meldingen veroorzaken.

## Kanalen van Yusuda en richttijden

Op `ysdhy.cn/services.html` geeft Yusuda gemiddelde richttijden vanaf vertrek uit het magazijn tot bezorging, exclusief douanecontroles, feestdagen en extreem weer:

| Kanaal | Gewichtslimiet | Richttijd | Gepubliceerde kenmerken |
| --- | --- | --- | --- |
| Europalijn (`欧洲专线小包`) | 0,05–2 kg | 8–14 werkdagen (West-Europa) | Ruim 20 Europese landen (o.a. NL, DE, FR, IT, ES, UK); btw-/IOSS-ondersteuning; lokale bezorging |
| VS-lijn (`美国专线小包`) | 0,05–2 kg | 7–12 werkdagen | Directe vlucht Guangzhou–VS; lokale bezorging |
| Canadalijn (`加拿大专线小包`) | 0,05–2 kg | 9–15 werkdagen | Aangiften voor de CBSA (Canada); lokale bezorging |
| China Post EUB (`中邮EUB`) | Tot 2 kg (zijde ≤ 60 cm) | 10–20 werkdagen | Voordelig aangetekend klein pakket (200+ bestemmingen) |
| China Post EMS (`中邮EMS`) | Tot 30 kg | 5–10 werkdagen (grote ontwikkelde landen) | Prioritaire inklaring via het postnetwerk (200+ bestemmingen) |
| China Post E-Express (`中邮E特快`) | Tot 2 kg | 6–12 werkdagen | Postdienst met strakkere streeftijden (Europa, Noord-Amerika, Azië-Pacific) |

## Bezorging in Nederland en EU-douane

Na de invoerinklaring meldt de dienstenpagina van Yusuda overdracht aan een lokaal bezorgnetwerk, zonder één Nederlandse bezorger te noemen. Zodra Yusuda's tracking die partner en het lokale nummer noemt, toont Peek ze; Peek volgt het pakket bij die vervoerder pas zodra die vervoerder het zelf scant en als Peek diens tracking kan lezen. Meldingen, nieuwe pogingen en bewaartermijnen hangen daarna af van die lokale bezorger.

**Douane en btw in Nederland (EU).** Bij online bestellingen van buiten de EU gelden boven op de invoer-btw twee Europese heffingen: een tijdelijk douanerecht van **€ 3 per "goederenitem"** op bestellingen tot € 150 (sinds 1 juli 2026 en tot 1 juli 2028, ongeacht de btw-regeling inclusief IOSS) en de EU-afhandelingsvergoeding (*Union handling fee*) van **€ 2 per artikel**, ongeacht de waarde (sinds 1 november 2026). Volgens *Your Europe* vormt een "goederenitem" een groep producten met dezelfde goederencode en hetzelfde land van oorsprong (twee T-shirts kosten € 3, maar een T-shirt en een broek tellen als twee items en kosten € 6), en int de verkoper of vervoerder het recht van € 3. Controleer op je bon of de webshop btw (IOSS) en rechten al bij het afrekenen heeft meegenomen. Zie [parcels held at customs](guide:customs) en [tracking parcels from China](guide:tracking-from-china) (in het Engels).

## Yusuda-pakket vertraagd, stil, kwijt of als bezorgd gemeld

**Nog geen scans.** Volgens de FAQ op `ysdhy.cn` verschijnt de eerste scan meestal **24 tot 48 uur** na verzending uit het magazijn; staat er na **72 uur** nog niets, vraag de verkoper dan om navraag te doen bij zijn Yusuda-adviseur.

**Stilte onderweg.** Enkele dagen zonder update zijn normaal tijdens luchtvracht, inklaring of overdracht aan de Nederlandse bezorger. Zie [why tracking stops updating](guide:tracking-not-updating) (in het Engels).

**Te laat, kwijt of "Delivered" maar niets ontvangen.** Yusuda werkt voor zakelijke verkopers: **neem eerst contact op met de verkoper** of het platform. Volgens *Your Europe* moet de verkoper binnen **30 dagen** leveren (tenzij anders afgesproken). Blijft levering uit, wijs de verkoper daarop en geef een redelijke extra termijn; levert hij ook dan niet, dan mag je annuleren en moet je zo snel mogelijk je geld terugkrijgen (extra tijd hoeft niet bij weigering of een vooraf gemelde essentiële datum). De verkoper moet levering bewijzen als het pakket niet aankomt; kijk bij "Delivered" ook in de brievenbus, bij de deur en bij buren.

**Beschadigd of ondeugdelijk product.** De verkoper is verantwoordelijk voor schade totdat jij het pakket ontvangt. In Nederland heb je volgens *Rijksoverheid.nl* recht op een **deugdelijk product** zonder vaste eindtermijn van twee jaar (verwachte levensduur op basis van product, prijs, merk en beloften): gratis reparatie, vervanging of terugbetaling via de verkoper; binnen 12 maanden na aankoop moet de verkoper bewijzen dat een gebrek jouw schuld is, daarna ligt de bewijslast bij jou, en eigen schuld of normale slijtage vallen erbuiten. Zie [delivered but not received](guide:delivered-not-received), [damaged parcels](guide:damaged-parcel), [lost parcels](guide:lost-parcel) en [returned to sender](guide:returned-to-sender) (in het Engels).

## Contact met Yusuda

Begin bij de verkoper, die een eigen contactpersoon bij Yusuda heeft. Gegevens gelezen op 22 december 2026 op `ysdhy.cn/contact.html` (Chinees, tijd in Peking):

- **Telefoon:** `19919081024` (`+86 199 1908 1024` vanuit Nederland)
- **E-mail:** 3971994207@qq.com
- **Openingstijden:** maandag t/m zaterdag, 09:00–18:00 (exclusief Chinese feestdagen)
- **Locatie:** Guangzhou, provincie Guangdong (volledig kantooradres op aanvraag bij adviseur)

Sla het formulier op de contactpagina over: de site vermeldt uitdrukkelijk dat het een demoformulier is (`当前为前端演示表单`) en vraagt bezoekers om `19919081024` te bellen. Houd je `SYD…YQ`-nummer bij de hand.

## Een Yusuda-pakket volgen met Peek

Plak je `SYD…YQ`-nummer (`SYD4829173605YQ`, verzonnen) of `XM`-referentie (`XM4A9K2738194`, verzonnen) in [Peek](/). Kies Yusuda eventueel handmatig via "Change" (of "Change carrier" achteraf), ook vindbaar als `YUSUDA`, `YUSUDA Global Logistics` of `裕速达`.

Peek leest Yusuda's tracker rechtstreeks en toont de Engelse fase, de scans met plaatsen omgerekend van Pekingtijd naar jouw tijdzone, het land van bestemming, het hoofdnummer en — zodra Yusuda dit meldt — de lokale bezorger met lokaal nummer, met vooraf geschreven stappen apart gehouden. Via "Open the Yusuda website" open je de zending op Yusuda's tracker. Peek toont geen verwachte bezorgdatum, gewicht, handtekening of bezorgbewijs en kan geen contact opnemen met Yusuda of de verkoper. Je kunt meldingen instellen op "Every scan", "Important steps" of "Delivery only".

## Veelgestelde vragen over Yusuda

### Wat voor bedrijf is Yusuda?

Yusuda is de handelsnaam van Guangzhou Yusuda Freight Forwarding Co., Ltd. (`广州裕速达货运代理有限公司`) in Guangzhou. Op `ysdhy.cn/about.html` staat dat het bedrijf in 2016 startte met China Post-kanalen, in 2019 een VS-lijn opende, in 2022 lijnen naar Europa en Canada toevoegde en in 2024 online tracking lanceerde.

### Wie bezorgt Yusuda-pakketten in Nederland?

De website van Yusuda noemt geen specifieke Nederlandse bezorger. Zodra Yusuda's tracking die bezorger en het lokale nummer vermeldt, toont Peek ze en volgt het pakket daar pas verder zodra die vervoerder zelf scant en Peek diens tracking kan lezen.

### Waarom toont mijn `SYD…YQ`-nummer nog geen scans?

Volgens de FAQ op `ysdhy.cn` verschijnt de eerste scan meestal binnen 24 tot 48 uur na verzending uit het magazijn. Wacht tot 72 uur; staat er dan nog niets, vraag de verkoper dan om de verzending en alle 15 tekens te controleren.

### Zijn de genoemde levertijden van Yusuda gegarandeerd?

Nee. In de FAQ staat dat het gemiddelde richttijden onder normale omstandigheden zijn, zonder douanecontroles, feestdagen of extreem weer.

:::sources
- [Yusuda: Startpagina](http://www.ysdhy.cn/) – naam `广州裕速达货运代理有限公司`, lijnen, telefoon, e-mail
- [Yusuda: Over ons](http://www.ysdhy.cn/about.html) – mijlpalen 2016–2024
- [Yusuda: Producten en diensten](http://www.ysdhy.cn/services.html) – richttijden, gewichten, 20+ Europese landen incl. NL, btw/IOSS, 24–48 u / 72 u
- [Yusuda: Contact](http://www.ysdhy.cn/contact.html) – telefoon, e-mail, ma–za 09:00–18:00, Guangzhou, demoformulier
- [Europese Commissie: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – € 3 douanerecht (≤ € 150, van 1 juli 2026 tot 1 juli 2028) en € 2 vergoeding (sinds 1 november 2026)
- [Europese Commissie: Guidance on the EUR 3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – € 2 ongeacht waarde; € 3 incl. IOSS
- [Your Europe: Verzending en levering](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_nl.htm) – 30 dagen, extra termijn, uitzonderingen, schade, € 3 per "goederenitem"
- [Your Europe: FAQ Verzending en levering](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_nl.htm) – bewijslast levering bij verkoper
- [Rijksoverheid: Welke garanties heb ik op een product?](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/bescherming-van-consumenten/welke-garanties-heb-ik-op-een-product) – recht op deugdelijk product zonder vaste 2-jaarstermijn, 12 maanden bewijslast, uitzonderingen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – `SYD…YQ`/`XM`, Pekingtijd, vooraf geschreven stappen, overdracht
:::
