---
title: JCEX sporing: JCZ-numre, statuser og hvem der leverer
description: Spor en JCEX-pakke fra Kina: hvordan et JCZ…DH- eller JCZ…IN-nummer ser ud, hvad hver status betyder, hvem der leverer i dit land, og hvem du kontakter.
slug: jcex-sporing
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) er et logistikfirma i Hangzhou i Kina, som sender pakker til udlandet for netsælgere og overdrager dem til et fragtfirma i dit land på sidste strækning, såsom [USPS](carrier:usps) i USA eller Colissimo i Frankrig. Spor nummeret på JCEX's sporing, [track.jcex.com](https://track.jcex.com/), eller i feltet ovenfor. Butikken giver dig det sammen med ordrens forsendelsesoplysninger.

## JCEX sporingsnummer: hvordan det ser ud

JCEX offentliggør intet nummerformat. Dets fragtbrevsnumre begynder med JCZ og slutter med DH eller IN. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 cifre og DH (eller IN, som i `JCZ1234567890IN`): et JCEX-fragtbrev. |
| `JCZ123456789DH` | Kun 9 cifre: et fejlindtastet nummer, ikke et JCEX-format. |

Små bogstaver og mellemrum betyder intet i Peek. JCEX's sporing tager op til 100 numre ad gangen, adskilt af kommaer.

**Hvor du finder det.** Ingen JCEX-side siger, hvordan nummeret når dig. Sælgeren booker pakken og giver nummeret i forsendelsesmailen eller på ordresiden. Hvis du ikke kan finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) (på engelsk).

**Et andet nummer.** JCEX's sporing kan vise et andet nummer, `跟踪单号` (sporingsnummer), ved siden af fragtbrevet, når JCEX udfylder det. Peek læser det ikke: når USPS eller Colissimo står for leveringen, vises deres scanninger i stedet i JCEX's historik.

## JCEX sporingsstatuser forklaret

JCEX's sporing er kun på kinesisk, men hver linjes tekst kan være på engelsk, kinesisk eller begge dele efter en UTC-forskydning, et tidspunkt og et sted. De linjer folk ser, i den rækkefølge en pakke normalt møder dem, med hvad Peek viser, mens hver enkelt er den nyeste:

| JCEX siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipment order info received` | Sælgeren sendte ordren til JCEX. JCEX har ikke pakken endnu. | "Label created" |
| `Arrive at the delivery point` | JCEX's lager i Kina har modtaget pakken. Ikke dit lokale udleveringssted. | "In transit" |
| `Item outbound in sorting center` | Den forlod JCEX's sorteringscenter. | "In transit" |
| `Departed from origin facility to airport` | På vej til lufthavnen. | "In transit" |
| `Flight dispatched（航班已飞）` | Flyet er lettet. | "In transit" |
| `Flight arrived（航班已落地）` | Det landede i destinationslandet. | "In transit" |
| `Customs held（清关中）` | Importtold. Den kinesiske del siger "under toldbehandling": ikke nødvendigvis et problem. | "At customs" |
| `Clearance processing complete（清关完成）` | Gennem tolden. | "In transit" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Venter på lastbilen til leveringsfirmaet. | "In transit" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Afleveret på leveringsfirmaets depot, ikke til dig. | "In transit" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Leveringsfirmaet har pakken. | "In transit" |
| `out for delivery` | Ude til levering. | "Out for delivery" |
| `Delivered` | Leveret til dig. | "Delivered" |

`The order information has been sent` og `货物电子信息已经收到` betyder det samme som første række, `到达收货点(包裹已入库)` at et JCEX-indleveringssted har registreret pakken. `under clearance` er importtold og `CUSTOMS CLEARANCE COMPLETE` dens afslutning. `InTransit_Arrival` og `InTransit_Departure` markerer en hub i Hongkong, og `turck transferring（卡车运输中）` (JCEX's stavemåde) en pakke på en lastbil. Efter overdragelsen kommer leveringsfirmaets egne linjer: USPS's på engelsk, såsom `Departed USPS Regional Facility`, `In Transit to Next Facility` og `ARRIVAL AT POST OFFICE` (alle "In transit"), og Colissimos på fransk. Colissimos `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (på det lokale distributionssted, klargøres til ruten) vises som "Out for delivery", og `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` som "Delivery attempted". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` er kun leveringsfirmaets etiket, før det har pakken: "Label created".

Over linjerne placerer JCEX's sporing hver pakke under en samlet statusetiket, forklaret i en note: `收到信息` (afventer afhentning), `运输中` (under transport), `到达待取` (venter på et udleveringssted), `派送途中` (ude til levering), `投递失败` (mislykket leveringsforsøg), `可能异常` (muligt problem), `运输过久` (under transport længe uden levering) eller `查询不到` (ingen sporing fundet).

To ting forvirrer folk. JCEX registrerer overdragelsen til leveringsfirmaets depot som leveret, så siden kan mærke en pakke `已签收` (kvitteret for), mens det firma stadig har den: læs de nyeste linjer. Og `Arrive at the delivery point` kommer i begyndelsen, i Kina, ikke i nærheden af dig.

## Hvem leverer JCEX-pakker

JCEX leverer ikke selv i dit land. Dets sider siger, at små pakker (op til 2 kg med fly) leveres af postvæsenet, og tungere eksprespakker af postvæsenet eller en kommerciel kurer. I historikker læst på JCEX's sporing leverede USPS i USA og Colissimo, [La Poste](carrier:la-poste)s pakketjeneste, i Frankrig.

JCEX offentliggør ingen regler for leveringsforsøg, beskedkort, udleveringssteder eller opbevaringstid: det er leveringsfirmaets regler, og dets linjer i JCEX's historik siger, hvad det gjorde. I en fransk historik skrev Colissimo, at det ikke kunne levere pakken og ville tage den med ud igen næste dag (undtagen søndage og helligdage). Peek viser ikke det firmas eget nummer, så bed sælgeren om det, hvis du skal aftale ny levering.

## JCEX-pakke udebliver eller sporingen står stille

**Hvem handler.** JCEX's kunder er de sælgere, der sender med dem. JCEX offentliggør ingen reklamationsvej for modtagere, så ved en forsinket, bortkommet, beskadiget eller returneret pakke skal du kontakte sælgeren eller den markedsplads, du købte fra.

**Ingen sporing endnu.** JCEX's sporing viser `查询不到` uden linjer både for et nyt fragtbrev, den endnu ikke har scannet, og for et nummer, den ikke kender; imens viser Peek "Waiting for JCEX". Hvis JCEX's svar indeholder fragtbrevet, bliver den stående til første scanning uden opfordring til at tjekke nummeret. Hvis JCEX stadig ikke kender nummeret to dage senere, og intet andet har svaret for det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. Uanset hvad bør du tjekke nummeret hos sælgeren, hvis intet ændrer sig. Hvis `Shipment order info received` stadig er eneste linje en dag senere, bemærker Peek, at sælgeren endnu ikke har overdraget pakken til JCEX: spørg sælgeren, hvornår det sker.

**Ingen opdatering.** JCEX siger ikke, efter hvor lang tid en pakke tæller som `运输过久`. Hvis intet rører sig, spørg sælgeren, som bookede pakken og kan spørge JCEX. Mere i [hvorfor sporingen stopper med at opdatere](guide:tracking-not-updating) (på engelsk) og [sporing af pakker fra Kina](guide:tracking-from-china) (på engelsk); ved toldstop eller importafgifter, som i EU nu inkluderer et håndteringsgebyr på 2 € pr. varetype (gældende siden 1. november 2026), se [pakker tilbageholdt i tolden](guide:customs) (på engelsk).

**Leveret, men ikke der.** Tjek at leveringslinjen kommer fra leveringsfirmaet, ikke fra JCEX's overdragelse. Gør den det, se [leveret, men ikke modtaget](guide:delivered-not-received) (på engelsk).

## JCEX kontaktnummer og kundeservice

Som læst den 21. oktober 2026 angiver JCEX ét sæt kanaler, alle i Kina:

- **Hotline**: 400-887-1083, et kinesisk servicenummer, 9:00 til 18:00 kinesisk tid, mandag til fredag. Lukket i weekender og på helligdage.
- **E-mail**: cs@jcex.com.cn, som sidens sidefod kalder klageadressen.
- **WeChat**: en kundeservicekonto, nævnt i sidens sidefod med samme åbningstider.
- **Hovedkontor**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

Kontaktsiden lister også afdelinger rundt i Kina, som betjener sælgere, og ingen kontakt for modtagere i udlandet. Spørg sælgeren om ordren, og leveringsfirmaet om selve slutleveringen.

## Spor en JCEX-pakke med Peek

[Peek](/) navngiver JCEX med det samme fra et `JCZ…DH`- eller `JCZ…IN`-nummer, som intet andet fragtfirma i kataloget deler. Et track.jcex.com-link med `?nums=` og nummeret kan også indsættes. Peek sporer kun JCEX's JCZ-fragtbrevsnumre: for et ordrenummer, bed sælgeren om fragtbrevet.

Peek læser JCEX's egen sporing og viser status, historikken med hvert scanningssted på et kort, leveringstidspunktet og destinationslandet. Den viser en linjes engelske tekst, hvor JCEX har en, og leveringsfirmaets linjer som skrevet, undtagen præcise træffere som `Delivered`, der vises med Peeks egne ord. `Arrive at the delivery point` og overdragelsen til depotet tæller som under transport, ikke som klar til afhentning eller leveret. Hver scannings tidspunkt læses efter uret, JCEX angiver for den — Kinas eller dit lands — og vises i din egen tidszone. Rækker dateret efter opslaget og den tidslinje, JCEX undertiden skriver på forhånd frem til overdragelsen, er ikke scanninger: Peek udelader dem af scanningerne og viser en gentaget række én gang. En række, JCEX har skrevet på forhånd, tæller aldrig som en scanning: den ændrer ingen status eller forventet dato og sender ingen besked. Historikken åbner da med "JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." indtil pakken er leveret eller returneret, og "Show them" viser disse rækker nedtonet, hver med "Predicted for" og dagen, mens den ligger forude, og "Written in advance for", når den er passeret. Er en af dem en levering, hvis tid er kommet, og siger ingen scanning, at pakken er leveret eller returneret, tilføjer Peek under status: "JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX."

Da JCEX ikke nævner noget leveringsfirma, og Peek ikke læser det andet nummer, følger Peek JCEX-nummeret hele vejen i stedet for at skifte til USPS eller Colissimo, hvis scanninger kommer gennem JCEX's historik. Den viser ingen forventet leveringsdato, tjeneste eller leveringsbevis for JCEX.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, eller hvert 2. minut fra kl. 6:00 lokal tid på dagen, hvor pakken går ud til levering, mens JCEX's egen sporing svarer (kun gennem sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. Den kan give besked ved hver scanning, kun vigtige trin eller "Delivery only". Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan ikke kontakte JCEX eller sælgeren for dig.

## Spørgsmål om JCEX sporing

### Er JCEX legitimt?

Ja. JCEX er varemærket for Jiacheng International Logistics, grundlagt i 2000 i Hangzhou i Kina, hvori det i Shanghai børsnoterede Huamao Logistics har ejet en andel siden 2021. Selskabet siger, at det er udpeget logistikudbyder for platforme som Alibaba.com, Cainiao og DHgate.

### Hvad betyder "Arrive at the delivery point" hos JCEX?

Det betyder, at JCEX's lager i Kina har modtaget pakken. Det kommer tidligt i historikken før flyet og har intet at gøre med et udleveringssted i nærheden af dig.

### Hvorfor siger JCEX leveret, når jeg ikke har min pakke?

JCEX registrerer sin overdragelse til leveringsfirmaets depot som leveret: linjen `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` betyder, at det lokale fragtfirma nu har den. Vent på det firmas egne linjer, som ender med `Delivered`.

### Hvem leverer JCEX-pakker i USA?

I amerikanske historikker læst på JCEX's sporing leverede USPS. Dets linjer, såsom `ARRIVAL AT POST OFFICE` og `out for delivery`, vises i JCEX's historik.

### Hvor lang tid tager JCEX om at levere?

På sin småpakkelinje oplyser JCEX sælgere 13 til 16 arbejdsdage til USA, 8 til 11 til Storbritannien og 9 til 13 til Europa. Det er butikkens estimat for din ordre, du bør gå efter.

:::sources
- [JCEX: 全球轨迹查询平台 (sporing)](https://track.jcex.com/) – kun kinesisk sporing, op til 100 numre, samlede statusetiketter og noter, scanningsordlyd, sete leveringsfirmaer, tomt andet nummer, overdragelse registreret som leveret
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – hotline, e-mail, åbningstider, hovedkontor, afdelinger
- [JCEX: 佳成国际物流 (forside)](https://www.jcex.com/) – klage-e-mail, WeChat-kundeservice, åbningstider, Huamao-ejerandel
- [JCEX: 佳成介绍 (om)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – grundlagt 2000, grænseoverskridende e-handelssælgere, Huamao 2021
- [JCEX: Engelsk side](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, platforme det betjener, klage-e-mail
- [JCEX: 国际小包 (små pakker)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – op til 2 kg med fly, leveret af postvæsenet, leveringstider
- [JCEX: 国际快递与快运 (ekspres og fragt)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – leveret af postvæsenet eller kommercielle kurerer
- [Europa-Kommissionen: EU's toldreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € EU-håndteringsgebyr fra 1. november 2026
- [Europa-Kommissionen: Vejledning om 3 EUR told og EU-håndteringsgebyr](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € pr. varetype ved fjernsalg uanset værdi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hvad Peek viser, nummerformat, lager- og overdragelseslinjer, scanningsordlyd, USPS's og Colissimos videreførte linjer, rækker skrevet på forhånd
:::
