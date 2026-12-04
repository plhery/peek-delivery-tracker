---
title: YunExpress spor pakke: YT-numre, statusser og levering
description: Spor en YunExpress (YT / YT2)-pakke på yuntrack.com: hvilken transportør der bruger YT-numre, hvad statusser betyder, hvem der leverer og leveringstider.
slug: yunexpress-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

YunExpress (også skrevet Yun Express) er logistiktransportøren fra Shenzhen bag sporingsnumre, der starter med `YT` — herunder `YT2` og `YT22` — efterfulgt af 16 cifre (18 tegn i alt), brugt af sælgere på Amazon, Temu, SHEIN og AliExpress. Spor en `YT`-forsendelse på [yuntrack.com](https://www.yuntrack.com/), YunExpress' egen sporingsplatform, eller indsæt nummeret i feltet ovenfor. YunExpress nævner ingen sms'er eller e-mails til modtagere, så kig i butikkens forsendelsesmail eller på din ordreside.

## YunExpress sporingsnummer: YT og 16 cifre

Yuntrack beder om "your YunExpress tracking number (starting with YT)" og opgiver ingen længde. Opdigtede eksempler med [andre transportørers lignende numre](guide:tracking-number-formats):

| Nummer | Peek læser det som |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT og 16 cifre). |
| `YT1234567890123` | [YTO Express](carrier:yto), en anden transportør (YT og 13 cifre). |
| `YT123456789012345` | Ikke YunExpress (YT og 15 cifre): se efter et manglende ciffer. |
| `LP12345678901234` | En AliExpress-logistikreference (LP og 14 cifre), se [Cainiao](carrier:cainiao). |

Begynder det med YT2 eller YT22? Det er stadig et YunExpress-nummer: YT efterfulgt af 16 cifre, uanset hvad de starter med. YunExpress siger ikke, hvad cifrene står for, så tæl dem frem for at læse noget ind i dem.

Kan du ikke finde det i butikkens beskeder? Se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

Yuntrack tager op til 100 numre pr. søgning, adskilt af kommaer, mellemrum eller linjeskift. Når en lokal transportør overtager, kan pakkens detaljeside vise den transportørs eget nummer under "Additional Notes". YunExpress angiver ingen tid for, hvornår et nyt nummer vises; hvis yuntrack svarer `Not Found`, så tjek YT og alle 16 cifre, og bed derefter butikken om at bekræfte det.

## Hvad sporingsstatusser hos YunExpress betyder

Yuntrack er kun på engelsk. Den placerer hver pakke under en fane (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` eller `Returned`) og viser dens scanninger. De sædvanlige i grov rækkefølge:

| YunExpress siger | Hvad det betyder for dig |
| --- | --- |
| `Shipment information received` | Sælgeren har sendt oplysningerne; YunExpress har måske ikke pakken endnu. |
| `Shipment picked up` | YunExpress har hentet den hos sælgeren. |
| `The country of origin commences customs declaration.` | Eksporttold der hvor den sendes fra, ikke din. |
| `International flight has departed`, `Departed from AIRPORT` | På sit internationale fly. |
| `Start Customs Clearence` | Importtolden er begyndt (YunExpress' stavning). |
| `Customs inspection - Import` | Udtaget til toldkontrol. |
| `Clearance processing completed - Import` | Kommet gennem tolden. |
| `Delivered to local carrier` | Overdraget til den transportør, der leverer den, ikke til dig. |
| `Item accepted` | Videresendt fra den transportør: den har overtaget pakken fra YunExpress. En overdragelse, ikke en levering til dig. |
| `Arrived at GOFO Regional Destination Facility` | Nået frem til GOFO, den sidste-mile-transportør der nævnes i scanningen. |
| `The driver is out for delivery` | Ude med chaufføren. |
| `Your parcel is out for delivery.` | Videresendt fra J&T Express Australia for en pakke til Australien: ude med chaufføren. Kan slutte med J&T's kundeservicenummer. |
| `Item is out for delivery` | Videresendt fra transportøren bag `Item accepted`: ude med chaufføren. |
| `Delivered by Mailbox` | I din postkasse. |

`Transit` betyder undervejs; den nyeste scanning viser trinnet. YunExpress forklarer ikke `Alert`, sin fane for pakker med et problem: læs linjen under den og spørg butikken, hvis intet ændrer sig.

Efter `Delivered to local carrier` følger den lokale transportørs egne linjer, også på engelsk ([hvad de betyder](guide:tracking-statuses)). DPD's `Sender goods issue` er en dataregistrering, mens pakken stadig er i Kina, ikke et problem med dine varer. Hvis DHL i Tyskland overtager, videresender YunExpress dets linjer: `The instruction data for this shipment have been provided by the sender to DHL electronically` er DHL's dataregistrering, "Label created" i Peek; `Pick-up was successful.` er DHL's afhentning efter overdragelsen, ikke den første afhentning. Derefter kommer `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (mellem pakkecentre, ikke leveringsrunden) og `The shipment has been processed in the destination parcel center`, det tæt på dig, samt `Movement / tour vehicle arrived`, på leveringsdepotet før runden læsses: alle "In transit" i Peek. `Not delivered-Consignee could not be reached` er en runde uden at træffe nogen: "Delivery attempted". Yuntracks sidekode har også en fremdriftslinje (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); `Pickup` der er afhentningen hos sælgeren, ikke et afhentningssted. For nogle pakker viser yuntrack også en `Estimated delivery time`.

## Hvem leverer YunExpress-pakker i Storbritannien og USA

YunExpress flyver pakker ud af Kina, får dem toldbehandlet og overdrager dem derefter til en lokal transportør, [den sædvanlige rute for pakker fra Kina](guide:tracking-from-china). Linjerne efter `Delivered to local carrier` nævner sommetider den transportør, der har din.

**Storbritannien og Irland.** YunExpress lancerede en særlig UK-linje i 2016, men dets sider nævner ingen leveringspartner i Storbritannien eller Irland og intet kontor eller telefonnummer til modtagere der: for levering skal du spørge den transportør, der nævnes i din sporing. En af linjerne leverer i hele Storbritannien, inklusive øer indenfor, men ikke til øer udenfor som Jersey og Guernsey. Siderne siger intet til britiske købere om moms eller told; se [hvad du kan komme til at betale](guide:customs).

**USA.** YunExpress' kinesiske side tilbyder sælgere en sidste-mile-tjeneste, CIRRO-E-COMMERCE, uden at sige hvilke pakker den transporterer. Det lancerede også en "US Standard Postal Service"-linje i 2020, men oplyser ikke hvilken lokal transportør der leverer en bestemt amerikansk pakke. Nogle amerikanske historikker viser, at [GOFO](carrier:gofo) leverer: deres scanninger videresendes fra GOFO, den sidste-mile-transportør der nævnes i dem, og GOFO's egen sporing kender de pakker under samme YT-nummer.

YunExpress siger intet til modtagere om leveringsforsøg, kort, opbevaringstider eller ombookning; tjek den lokale transportør nævnt i sporingen for dette.

En udateret kinesisk YunExpress-artikel beskriver afhentningsstedslinjer i Europa: YunExpress vælger det nærmeste afhentningssted eller den nærmeste pakkeboks inden for 3 km, eller du vælger selv. Den angiver 6 til 10 kalenderdage i gennemsnit fra indlevering til punktet og siger, at sporingen viser punktets adresse.

## YunExpress-sporing opdaterer ikke, forsinket eller bortkommet

YunExpress giver ikke modtagere nogen trin, klageformular eller frist for en fastlåst, forsinket, bortkommet eller beskadiget pakke. Dets kunde er kontoindehaveren, der underskriver kontrakten, så sælgeren eller butikken har kravet: kontakt butikken eller markedspladsen med dit ordre- og YT-nummer. For lange pauser mellem scanninger, se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating).

Sidder fast på `Customs inspection - Import`? YunExpress' blog for sælgere siger, at udtagelse ikke i sig selv betyder et langt ophold; kontrolniveauet afgør det. En dokumentkontrol tilføjer typisk et par arbejdsdage til omkring en uge; en scanning eller fysisk inspektion ofte en til to uger, undertiden med lager- eller inspektionsgebyrer; en gennemgang hos myndighederne uger til over en måned. Hvad du kan komme til at skylde står i [pakke tilbageholdt i tolden](guide:customs).

Markeret som leveret men ikke der? Sporingssiden kan tilbyde et leveringsbevis; spørg derefter den lokale transportør og butikken, og se [hvad du ellers skal tjekke](guide:delivered-not-received). `Returned` betyder, at den er på vej tilbage; YunExpress offentliggør ingen returregler for modtagere, så spørg butikken.

## YunExpress telefonnummer og kundeservice

I oktober 2026 anførte YunExpress intet telefonnummer, ingen formular og intet kontor til modtagere i Storbritannien, Irland eller USA. Det anførte:

- **E-mail** info@yunexpress.com, som "Customer Service" i sidefoden på yunexpress.com, kl. 8:00 til 23:00 uden tidszone. Det siger ikke, at modtagere betjenes; forsiden tilbyder "Human experts with rapid responses (EN/CN)".
- **Telefon** 400-8575-500 på yunexpress.cn, et nummer i Fastlands-Kina; det oplyser ikke, om det virker fra udlandet.
- **Regionale kontakter** kun for Asien og Australien.

Yuntracks Feedback-boks handler om hjemmesiden. Begynd med butikken, der har kontrakten, derefter den lokale transportør nævnt i sporingen. Hvis det er GOFO i USA, findes dets kundeservice på dets amerikanske side, gofo.com.

## Sporing af en YunExpress-pakke med Peek

[Peek](/) genkender YT og 16 cifre som YunExpress og tager yuntrack.com-links. Mens du har pakken åben, eller på dens leveringsdag med beskeder slået til, tjekker den op til hvert 10. minut (hvert 5. minut fra kl. 06.00 lokal tid den dag, pakken scannes ude til levering, mens YunExpress' egen sporing svarer); ellers hver time. Via sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Den sætter hver scanning på et kort og kan give dig besked, når status ændrer sig. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den viser status, historik, stedet for hver scanning og leveringstidspunkt. Scanninger i Kina læses efter Kinas ur; flyets landing og linjerne der ender på `- Import`, når de ikke nævner nogen by, efter uret i den ankomstlufthavn YunExpress angiver; J&T Express Australias scanninger af en pakke til Australien efter Sydney-tid uanset hvilken delstat depotet ligger i; og de fleste andre efter uret på deres sted eller, når de ikke nævner noget, efter scanningerne før eller efter dem. Den viser hvert tidspunkt i din enheds tidszone.

Når YunExpress nævner den lokale transportør og dens nummer, kan Peek følge pakken over til den transportør, dog ikke for enhver pakke. Den viser ingen forventet leveringsdato eller afhentningssted for YunExpress-pakker, udelader ordrereferencer og kan ikke kontakte YunExpress eller indgive krav for dig.

## Spørgsmål om YunExpress-sporing

### Hvilken transportør bruger YT- og YT2-sporingsnumre?

YunExpress, når `YT` efterfølges af 16 cifre (18 tegn i alt), inklusive numre der starter med `YT2` eller `YT22`. Både YunExpress' side og yuntrack beder om et nummer "starting with YT". `YT` og 13 cifre er [YTO Express](carrier:yto), en anden kinesisk transportør. Spor et YunExpress-nummer på yuntrack.com eller indsæt det i feltet ovenfor; når en lokal transportør overtager, kan sporingen også vise den transportørs nummer.

### Hvad er yuntrack.com, og hvilken branche er det i?

`yuntrack.com` er YunExpress' egen Track & Trace Platform. YunExpress er en grænseoverskridende pakkelogistik- og fragttransportør grundlagt i Shenzhen i 2014. YunExpress linker til den som "Tracking" fra yunexpress.com, og sporingsfeltet på yunexpress.com åbner dine resultater der. Den er på engelsk, tager op til 100 YT-numre pr. søgning og kræver ingen konto.

### Er YunExpress troværdigt?

Ja, det er et rigtigt logistikfirma: Shenzhen Qianhai YunExpress Logistics Co., Ltd., grundlagt i Shenzhen i 2014. Efter eget udsagn blev det en anbefalet logistikpartner for Amazon i 2017 og en officiel partner for AliExpress i april 2025.

### Hvor ligger YunExpress?

I Longgang District, Shenzhen, Kina. Det opgiver intet kontor til modtagere i Storbritannien, Irland eller USA; privatlivspolitikken fra 2024 nævner Hongkong YunExpress Logistics Limited som dataansvarlig uden for Fastlands-Kina.

### Hvor lang tid tager YunExpress om at levere?

Ifølge YunExpress' egne estimater til sælgere tager Standard Express 3 til 5 hverdage til Storbritannien, 5 til 8 til USA, 8 til 10 til Canada og 4 til 7 til Australien. Priority Express, lanceret i 2024 og dækkende Storbritannien og USA, angiver de samme 3 til 5 dage til Storbritannien bortset fra fjerntliggende postnumre, og 5 til 8 til USA. En kinesisk produktside for en anden linje angiver 5 til 8 arbejdsdage til Storbritannien, 6 til 10 til Irland og 8 til 15 til USA. Du kan normalt ikke se, hvilken linje sælgeren valgte, og toldkontroller lægger ekstra tid til.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – YunExpress' sporingsside, YT-numre, kun engelsk, Feedback
- [YunExpress: Yuntrack sidekode](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – "starting with YT", separatorer, faner, Alert, fremdriftslinje, Additional Notes, leveringsbevis, estimeret leveringstid
- [YunExpress: Yuntrack resultatsidekode](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – faner, Not Found, Last Mile Tracking, 100 numre pr. søgning, ingen konto nødvendig
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – virksomhed, adresse, e-mail, åbningstider, "starting with YT", sporingsfelt og link "Tracking" til yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, UK-linje 2016, amerikansk postlinje 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – kontraktholder som kunde, selskab i Hongkong
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – markedspladser
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standardtider
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – UK- og USA-linjer, tider, fjerntliggende postnumre
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – en anden linjes tider, UK-dækning uden Jersey eller Guernsey
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – afhentningsstedslinjer
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – AliExpress-partner
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – toldkontroller
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – småpakker, kinesisk nummer, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionale kontakter
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek læser og viser, GOFO's scanninger i YunExpress-historikker, scanningsure
:::
