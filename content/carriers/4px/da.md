---
title: 4PX sporing: numre, statusser og hvem du kontakter
description: Spor en 4PX-pakke fra Kina: hvordan et 4PX-nummer ser ud, hvad hver status betyder, hvem der leverer sidste strækning og hvem du spørger ved stop.
slug: 4px-sporing
published: 2026-12-02
updated: 2026-12-25
---

4PX (递四方速递, 4PX Express Co., Ltd.) er et grænseoverskridende logistikfirma med base i Shenzhen, Kina, som sender pakker til udlandet for onlinesælgere og overdrager dem til en transportør i dit land til sidste strækning. Spor nummeret på 4PX' egen side, [track.4px.com](https://track.4px.com/), eller i feltet ovenfor. Nummeret kommer fra den butik eller markedsplads, du handlede hos, i forsendelsesoplysningerne for din ordre.

## 4PX sporingsnummer: hvordan det ser ud

4PX offentliggør intet eksempelnummer; siden tager 5 til 50 bogstaver og cifre. Almindelige former, med opdigtede cifre:

| Nummer | Hvis det er |
| --- | --- |
| `4PX1234567890128CN` | 4PX, derefter 13 cifre og CN: 4PX' eget nummer. |
| `LP1234567890123CN` | LP, 13 cifre og CN: sandsynligvis 4PX. |
| `LP12345678901234` | LP og 14 cifre, intet CN: [Cainiao](carrier:cainiao), AliExpress' logistikreference. |
| `RR000000005GB` | Et [postalt forsendelsesnummer](guide:tracking-number-formats), der slutter på en landekode: postvæsenet i det land, her Royal Mail. |
| `YT1234567890123456` | Ikke 4PX, men [YunExpress](carrier:yunexpress). |

Peek accepterer også små bogstaver og mellemrum. 4PX' resultatside kan vise to numre: "4PX Order No." og et "Tracking No.", som tilhører den transportør, der leverer i dit land. Butikken giver dig måske det lokale nummer i stedet for 4PX' eget; 4PX' side svarer også på en del af dem.

## Forklaring af 4PX sporingsstatusser

4PX' scanningslinjer er normalt på engelsk, og siden kan oversætte dem til forenklet kinesisk eller vise originalteksten. De linjer, folk typisk ser, i den rækkefølge en pakke møder dem:

| 4PX skriver | Hvad det betyder for dig |
| --- | --- |
| `Parcel information received` | Sælgeren har oprettet forsendelsen. 4PX har ikke pakken endnu. |
| `4px received shipment.` | 4PX har modtaget pakken på sit lager. |
| `Shipment arrived at facility and measured.` | Målt på et 4PX-anlæg. |
| `Hand over to airline.` | Overdraget til flyselskabet til flyvningen til udlandet. |
| `Arrival to the destination airport` | Landet i dit land. |
| `Customs clearance agent received the shipment in destnation country.` | Hos tolden i dit land (stavefejlen er 4PX' egen). |
| `Released from customs: customs cleared.` | Toldbehandlingen er færdig; pakken sendes videre. |
| `In transit, it's progressing through post network` | Den lokale transportør har pakken. |
| `Out for delivery` | Med chaufføren på vej til dig. |
| `Delivery attempt unsuccessful` | Chaufføren kunne ikke levere den. |
| `Delivered, in/at mailbox` | Leveret i eller ved din postkasse. |

`Shipping information received`, `Waybill generated`, `Shipping label created` og `Advance notice - package information received.` betyder det samme som den første række. `Shipping label created, usps awaiting item` betyder, at der findes en USPS-label, og at USPS endnu ikke har scannet pakken; slutningen "usps awaiting item" kan også forekomme efter senere linjer.

Ud over scanningerne placerer 4PX hver pakke under én samlet mærkat. `receive forecast` er forhåndsbeskeden: 4PX har ordren, men ikke pakken. `In Transit` dækker alt fra lageret til sidste strækning. `Arrived for Pickup` betyder, at pakken venter på et udleveringssted. `Exception` dækker en utilgængelig modtager, forkert adresse, afvisning, skade, bortkomst, en pakke der ikke blev afhentet i tide, forsinkelse, et mislykket første forsøg eller toldproblemer. `Suspected return` betyder, at den leverende transportør måske sender den tilbage. `Trajectory stalled` betyder ingen opdatering i 15 dage, og `No Data Found` betyder, at 4PX intet finder på det nummer: det kan være tastet forkert eller endnu ikke have opdateringer.

## 4PX levering, afhentning og mislykket levering

4PX leverer ikke selv til din dør. Siden angiver, at pakken "bliver overdraget til leveringsfirmaet i destinationslandet", for eksempel [Royal Mail](carrier:royal-mail) i Storbritannien eller [USPS](carrier:usps) i USA. Når det sker, viser boksen "Terminal Service Provider" på resultatsiden firmaets kontaktoplysninger og hjemmeside.

Leveringsforsøg, adviseringer, ombooking og hvor længe en pakke opbevares følger den transportørs regler, ikke 4PX': 4PX offentliggør ingen. 4PX' note ved `Arrived for Pickup` beder dig hente pakken "så hurtigt som muligt for at undgå, at den returneres af tjenesteudbyderen". Efter `Delivery attempt unsuccessful` bruger du "Tracking No." og kontaktoplysningerne i den boks til at spørge den lokale transportør om ny levering eller afhentning.

## 4PX-pakke opdaterer ikke, er bortkommet eller returneret

**Ingen sporing endnu.** 4PX' side siger: "Der er i øjeblikket intet spor af din pakke. Vent venligst tålmodigt eller kontakt forhandleren for at forhøre dig om leveringsstatus." `No Data Found` kan også betyde en tastefejl i nummeret.

**Stået stille i dagevis.** Efter 15 dage uden en scanning placerer 4PX pakken under `Trajectory stalled` og skriver, at den kan være bortkommet eller forsinket, eller at en transportør ikke har indtastet sine scanninger. Tjek først den lokale transportørs egen sporing med "Tracking No.". Mere i [hvorfor sporing holder op med at opdatere](guide:tracking-not-updating).

**Leveret, men ikke modtaget.** 4PX' note under `Successful delivery` beder dig kontakte kundeservice for bekræftelse. Start hos den lokale transportør, der foretog leveringen: se [leveret men ikke modtaget](guide:delivered-not-received).

**Returneret eller bortkommet.** 4PX offentliggør ingen reklamationsproces eller frist for modtagere, og siderne beskriver returer og reklamationer som ydelser for sælgere. Butikken eller markedspladsen har kontrakten med 4PX, så bed dem om refusion eller en ny pakke, og spørg den lokale transportør om alt, der skete ved leveringen.

## 4PX kundeservice og kontaktnummer

Aflæst 11. oktober 2026 viser 4PX' sporingsside én kontakt for alle under Help, Contact Us:

- **Telefon**: 0755-23508000, et nummer i Shenzhen, Kina (+86 755 2350 8000 fra udlandet). Der oplyses ingen åbningstider eller sprog.
- **E-mail**: track@4px.com.
- **Adresse**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX oplyser ingen modtagerkontakt for Storbritannien, Irland, USA eller noget andet land. For alt om selve ordren er butikken hurtigere; til den endelige levering bruger du den lokale transportør i boksen "Terminal Service Provider".

## Spor en 4PX-pakke med Peek

[Peek](/) genkender et `4PX…CN`-nummer med det samme. For et LP-nummer, der slutter på CN, viser appen "Checking tracking services…" og derefter "4PX has this parcel.", når 4PX kender det; hvis ikke, vælger du transportøren med "Change". Et link fra track.4px.com med `#/result/0/` og nummeret læses som 4PX uanset hvilket nummer det indeholder, så det virker også til det lokale "Tracking No.". Ordrer med flere pakker går til universelle sporingstjenester.

Peek læser 4PX på engelsk og viser statussen, historikken med stedet for hver scanning på et kort, leveringstidspunktet, destinationslandet og den lokale transportør med dens nummer, når denne transportør er på Peeks liste (for eksempel USPS). Pakken kan da følges der, så snart den viser nyere fremskridt. 4PX giver ingen forventet leveringsdato eller vægt.

Scanningstider læses i 4PX' tidszoner, og en scanning uden tidszone efter stedets lokale ur, og vises i din enheds tidszone. Mens du har pakken åben, eller på leveringsdagen med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 6:00 lokal tid den dag pakken går ud til levering, så længe 4PX' egen sporing svarer; ellers hver time. Via sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Når en anden transportør overtager leveringen, følger Peek derefter den leverende transportørs tempo. Den kan give besked ved hver scanning, kun vigtige trin eller "Delivery only". Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan ikke kontakte 4PX eller butikken for dig.

## Spørgsmål om 4PX sporing

### Hvor har 4PX base?

I Shenzhen, Kina: sporingssiden oplyser 4PX Express Co., Ltd. i BaoAn District, ShenZhen. 4PX oplyser, at selskabet blev grundlagt i 2004.

### Er 4PX legitimt?

Ja, 4PX er et etableret kinesisk logistikselskab, der driver sin egen globale sporingsside og sammen med Cainiao en logistikpark i Dongguan. Hvis siden viser `No Data Found`, siger 4PX, at nummeret kan være forkert eller ikke opdateret endnu: tjek det, og spørg derefter butikken.

### Hvad betyder "Parcel information received" for en 4PX-pakke?

Sælgeren har oprettet forsendelsen og sendt dens oplysninger, men 4PX har endnu ikke modtaget pakken. Det næste trin, såsom `4px received shipment.`, kommer, når pakken når 4PX' lager.

### Hvor lang tid tager fragt med 4PX?

4PX offentliggør ingen leveringstider for modtagere, så det estimat, du skal regne med, er det, butikken eller markedspladsen viser for din ordre. Over for sælgere angiver 4PX 3–10, 7–10 eller 15–28 arbejdsdage for små pakker, alt efter tjenesten. Hvis intet bevæger sig i 15 dage, betragter 4PX pakken som gået i stå.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – nummerregler, samlede mærkater, oversættelse, boksen Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – mærkatnoter, overdragelse til lokal transportør, besked uden spor
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-mail, adresse
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamationer
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – virksomhed og sælgertjenester
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – returer som sælgertjeneste
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – grundlagt i 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiao og 4PX logistikpark
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek viser
:::
