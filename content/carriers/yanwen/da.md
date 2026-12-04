---
title: Yanwen sporing: UL…YP-format og hvem der leverer
description: Spor en Yanwen-pakke (UL…YP, UK…YP, BYS eller YW): hvad hver status betyder, hvilken lokal transportør der leverer, leveringstider og Yanwen-kontakt.
slug: yanwen-spor-pakke
published: 2026-10-11
updated: 2026-11-27
---

Et sporingsnummer med to bogstaver (ofte `UL` eller `UK`), 9 cifre og `YP` til sidst — eller `BYS` plus 9 cifre — tilhører Yanwen, et kinesisk logistikfirma grundlagt i Beijing i 1998, som sender onlineordrer til udlandet og overdrager dem til en lokal transportør for sidste strækning. Spor din pakke på Yanwens side, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), eller i feltet ovenfor; nummeret kommer fra butikken eller markedspladsen i din ordres forsendelsesoplysninger.

## Yanwen-sporingsnummer: sådan ser det ud

Yanwen offentliggør intet eksempelnummer og ingen hjælpeside for modtagere. De former, Yanwens pakker bærer, med opdigtede cifre:

| Nummer | Hvis det er |
| --- | --- |
| `BYS123456789` | BYS og 9 cifre: Yanwen. |
| `UL000000005YP` | To bogstaver, 9 cifre og derefter YP: Yanwen. UL og UK er almindelige starter. |
| `YWABC123456789012` | YW, tre bogstaver og 12 cifre: nummeret for sidste strækning på en pakke leveret i USA. |
| `RR000000005CN` | Samme postlignende form, der slutter på CN: [China Post](carrier:china-post), ikke Yanwen. |
| `YT1234567890123456` | Ikke Yanwen, men [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Ikke Yanwen, men [Cainiao](carrier:cainiao), AliExpress' logistikreference. |

Et postlignende Yanwen-nummer slutter altid på YP; enhver anden endelse tilhører et andet postvæsen. Yanwens resultatside viser to numre: "Tracking Number", som er Yanwens, og "Last Mile Tracking", som tilhører den transportør, der leverer i dit land. Hvis butikken gav dig det lokale nummer, svarer Yanwens side også på det. Kan du ikke finde noget nummer, så spørg butikken om det.

Yanwens side tager op til 100 numre ad gangen, men selvbetjeningssporing dækker kun fragtbreve fra det seneste år. Den sporer ikke China Post-produkter.

## Yanwen-sporingsstatusser forklaret

Yanwens sporingsside findes kun på engelsk og kinesisk, og Yanwens egne scanningslinjer er på engelsk i begge. Linjerne folk ser, i den rækkefølge en pakke møder dem:

| Yanwen skriver | Hvad det betyder for dig |
| --- | --- |
| `Order processed by shipper` | Sælgeren har booket forsendelsen. Yanwen har ikke pakken endnu. |
| `Yanwen Pickup Scan` | Yanwen har pakken i Kina. |
| `Yanwen facility - Outbound` | Den har forladt Yanwens sorteringscenter. |
| `Tendered for Delivery` | Overdraget til turen til udlandet, minutter efter at have forladt Yanwens sorteringscenter og før eksporttolden. Trods ordene er det ikke en leveringsrute. |
| `International shipment release - Export` | Eksporttolden i Kina er færdig. |
| `Port of departure - Departure` | Overdraget til flyselskabet og fløjet afsted. |
| `Port of destination - Arrival` | Ankommet til eller nær dit land. |
| `International shipment release - Import` | Importtolden har frigivet den. |
| `Batch delivery to carrier` | Overdraget til den lokale transportør. Dens scanninger følger. |
| `Parcel is out for delivery.` | På vej til dig (Yanwens egen amerikanske tjeneste). |
| `<User not at home>` | Et leveringsforsøg mislykkedes, videresendt fra den lokale transportør. |
| `Delivered.` | Leveret, med en lokal transportørs egne ord. |

`Order Submited.` og `Waybill Generated` betyder det samme som første række: kun pakkelabelen findes, og pakken har måske ikke forladt sælgeren. `Shipping Order Created.` er en partners ordremeddelelse: Peek beholder det trin, pakken allerede havde. `Pick up by local carrier at destination port` betyder det samme som `Batch delivery to carrier`. Derefter er linjerne den lokale transportørs egne, nogle gange med et landepræfiks eller et depotnavn i klammer: for eksempel USPS's `Out for Delivery` eller `Delivered, In/At Mailbox`. En lokal transportørs linjer står med store bogstaver uden navn: `ARRIVE TRANSITHUB` (dens transithub), `TASK ASSIGNED` (dens leveringsopgave) og `ORDER SORTED` (dens sortering), alle "In transit" i Peek. I Italien er `First parcel scan along Poste Italiane’s logistic network` Poste Italianes første scanning efter Yanwens overdragelse, ikke en ny afhentning ("In transit"). USPS's `Shipping Label Created, USPS Awaiting Item` kan dukke op, mens pakken stadig er i Kina: det er kun USPS's registrering af labelen, så Peek beholder det trin, pakken allerede havde, og viser intet sted for den. DHL's `The recipient has selected a Packstation as the new delivery address.` kan også komme, mens pakken stadig er i Kina: den registrerer blot, at du valgte en DHL Packstation til levering, og Peek behandler den på samme måde.

Nogle pakker overdrages til China Post efter `Yanwen facility - Outbound`. Yanwen videreformidler da China Posts scanninger på kinesisk, som forklares på [China Post](carrier:china-post)-siden; `中国邮政已收取邮件` er den overdragelse. `【…】退回，备注:安检退回` betyder, at et sorteringscenter sendte pakken tilbage ved sin sikkerhedskontrol og behandler den, før den sendes videre: det er ikke en returnering til sælgeren. Peek viser det som "Needs attention".

Over scanningerne placerer Yanwen hver pakke i en kategori. `Info_Received` er labelstadiet. `In_Transportation` dækker alt fra flyvningen til tolden og den lokale strækning. `End_of_Tracking` betyder, at Yanwen holdt op med at følge pakken: det siger intet om, hvor pakken er, og er hverken en levering eller et tab. `Not_Found`, med linjen `No information was found`, betyder, at Yanwen intet har under det nummer. En leveret pakkes række viser antallet af dage, det tog, såsom "Delivered（7d）".

## Yanwen-levering, afhentning og mislykket levering

Yanwen leverer ikke selv i Europa: de siger, at de arbejder "med lokale transportører om at udføre pakkeleveringen på den sidste strækning". Når de nævner den transportør, viser resultatsiden en noteboks med "Distributor", "Distributor Website" og "Contact Number". For nogle pakker er boksen tom.

Hvem der leverer, afhænger af landet og butikkens valg af tjeneste. Yanwens produktliste nævner f.eks. britiske linjer via [Royal Mail](carrier:royal-mail), Yodel, Hermes og [Evri](carrier:evri). I USA er pakker sporet på Yanwens side blevet leveret af [USPS](carrier:usps), [UniUni](carrier:uniuni) eller YanwenExpress, et amerikansk sidste-strækning-firma, hvis side ikke siger, om det er knyttet til Yanwen (se [YWE](carrier:ywe)), og i Canada af Emile eller UniUni. I Australien overdrager Yanwen sine pakker i partier til [J&T Express Australia](carrier:j-and-t-au) ved ankomsthavnen; J&T's scanninger vises derefter i Yanwens historik, og Peek viser J&T's afhentning som "In transit".

Forsøg, afhentningssedler, ombooking og hvor længe en pakke ligger, er den lokale transportørs regler: Yanwen offentliggør ingen. `Available_For_Pick_Up` betyder, at pakken venter ved et afhentningssted; `Undelivered` betyder, at levering mislykkedes. Brug nummeret "Last Mile Tracking" og kontakten i noteboksen til at spørge den transportør om ny levering.

På resultatsiden viser hver scanning sin GMT-forskydning.

## Yanwen-pakke opdaterer ikke, bortkommet eller returneret

**Ingen sporing endnu.** Mens pakken står på `Info_Received`, har sælgeren oprettet en label men måske ikke indleveret den. Spørg butikken, hvornår den blev sendt.

**Sidder fast i dagevis.** Når pakken er hos den lokale transportør, så tjek den lokale transportørs egen sporing med nummeret "Last Mile Tracking". Mere i [hvorfor sporingen holder op med at opdatere](guide:tracking-not-updating).

**Leveret, men ikke der.** Den lokale transportør udførte leveringen, så start der, og derefter butikken. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet, beskadiget eller returneret.** Yanwen offentliggør ingen reklamationsproces, frist eller erstatning for modtagere. Dens sider er for sælgere, og butikken eller markedspladsen har kontrakten med Yanwen, så bed dem om en refusion eller en ny pakke. `Exception` og `Returned` er Yanwens kategorier for disse tilfælde.

**Ældre pakker.** Fragtbreve falder ud af selvbetjeningssporing efter et år; Yanwens meddelelse siger, at en medarbejder på hotlinen stadig kan slå dem op.

## Yanwen kontaktnummer og kundeservice

Yanwen opgiver disse kanaler:

- **Hotline**: 400-108-5656, mandag til lørdag kl. 9.00–18.00, ifølge dens kinesiske kontaktside. Et 400-nummer er et kinesisk servicenummer; Yanwen oplyser ikke, om det virker fra udlandet, eller hvilke sprog der tales.
- **E-mail**: marketing@yw56.com.cn, den eneste adresse på den engelske side. Yanwen kalder den ikke en supportadresse.
- **Andre kanaler**: en onlinechat nederst til højre på yw56.com.cn, en kundeportal og en WeChat-konto, alt på kinesisk og rettet mod sælgere.
- **Amerikansk sidste strækning**: YanwenExpress' kundesupportside viser intet telefonnummer og ingen e-mailadresse.

Yanwen offentliggør ingen kontakt for noget europæisk land. For ordren er butikken eller markedspladsen hurtigere; for selve leveringen bruger du transportøren og nummeret i noteboksen.

## Spor en Yanwen-pakke med Peek

[Peek](/) genkender BYS-numre, YP-numre og amerikanske YW-numre med det samme. Et YP-nummer med forkert kontrolciffer genkendes ikke som Yanwens: vælg Yanwen med "Change". Et link fra track.yw56.com.cn med `nums=` læses som Yanwen, uanset hvilket nummer det indeholder, så det virker også til det lokale nummer.

Den viser status, historikken med by eller region for hver scanning på et kort, leveringstiden, modtagerlandet og den lokale transportør med dens nummer ("Delivery with" den transportør, eller "Announced to …, not received yet", mens den transportør kun har forhåndsmeldingen uden egen scanning). Når Yanwen navngiver en lokal transportør i Peeks liste, og nummeret passer til den, spørger Peek den transportør og skifter over til den, så snart den viser nyere fremskridt. Yanwen giver ingen forventet leveringsdato; Peek viser intet afhentningssted og udelader ordrereferencer, kontakter og postnumre.

Scanningstider læses med Yanwens GMT-forskydninger og vises i din enheds tidszone, og gentagne scanninger fjernes. Et videresendt USPS-trin `In Transit to Next Facility` dateret ved midnat viser kun sin dag, da USPS kun daterer de trin med dag. `Delivered` og `Out for delivery` vises med Peeks egne ord; andre linjer som skrevet, herunder `Delivered.`. Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 6.00 lokal tid på den dag pakken går ud til levering, så længe Yanwens egen sporing svarer; ellers hver time. Gennem sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Når en anden transportør overtager leveringen, følger Peek den transportørs eget tempo. Den kan give dig besked om hver scanning, kun vigtige trin eller "Delivery only". Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan ikke kontakte Yanwen eller butikken på dine vegne.

## Spørgsmål om Yanwen-sporing

### Hvad betyder et sporingsnummer, der slutter på YP (som UL…YP)?

To bogstaver (ofte `UL` eller `UK`), 9 cifre og `YP` er Yanwens postlignende sporingsformat — `YP` står for Yanwen snarere end et lands postvæsen. Yanwen håndterer turen ud af Kina og overdrager pakken til en lokal transportør i dit land, som kan tildele et andet sporingsnummer for sidste strækning.

### Hvor er min Yanwen-pakke?

Den seneste scanning viser dens trin og, når det er registreret, en by eller region. Når `Batch delivery to carrier` vises, har en lokal transportør i dit land pakken: tjek Yanwens resultatside eller Peek for den transportørs navn og sporingsnummer for sidste strækning.

### Hvad betyder Yanwen facility - Outbound?

Pakken har forladt Yanwens sorteringscenter i Kina. Derefter kommer `Arrived at domestic terminal station`, eksporttold (`International shipment release - Export`) og den internationale flyvning.

### Er Yanwen troværdigt?

Ja. Yanwen er et logistikfirma grundlagt i Beijing i 1998, der blev anbefalet logistikudbyder for AliExpress og eBay i 2015 og sender grænseoverskridende pakker, hvor lokale transportører klarer den sidste strækning.

### Hvor lang tid er Yanwen om at levere?

Yanwen offentliggør ingen leveringstider for modtagere, så gå efter det leveringsestimat, butikken eller markedspladsen viser på din ordre. Selvbetjeningssporing dækker fragtbreve fra det seneste år; for pakker fra Kina generelt, se [sporing af en pakke fra Kina](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – sporingsside, sprog, resultatkolonner, kategorier, noteboks, hotline
- [Yanwen: 燕文追踪 (sporing, kinesisk)](https://track.yw56.com.cn/) – scanninger på engelsk, China Post-notis
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – selskab, 1998 Beijing, sidste strækning via lokale transportører, hotline, e-mail
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress og eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – hotline, e-mail
- [Yanwen: 联系我们 (kontakt os)](https://www.yw56.com.cn/webfile/联系我们/) – hotlinetider, produktlinjer via Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (officielle sporingskanaler)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numre, etårsgrænse, telefonopslag, chat, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – levering på sidste strækning i USA
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – intet telefonnummer eller e-mailadresse
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek viser, J&T Express Australias scanninger efter partioverdragelse, DHL's Packstation-notis, en lokal transportørs scanninger med store bogstaver, Poste Italianes første scanning
:::
