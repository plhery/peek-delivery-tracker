---
title: JCEX sporing: JCZ-numre, statuser og hvem som leverer
description: Spor en JCEX-pakke fra Kina: hvordan et JCZ-fraktbrevnummer ser ut, hva hver status betyr, hvem som leverer i landet ditt og kontakt.
slug: jcex-sporing
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) er et logistikkselskap i Hangzhou i Kina som sender pakker utenlands for nettbutikker og overleverer dem til en transportør i landet ditt for den siste etappen, for eksempel [USPS](carrier:usps) i USA eller Colissimo i Frankrike. Spor nummeret på JCEXs sporingsside, [track.jcex.com](https://track.jcex.com/), eller i feltet over. Butikken oppgir det i bestillingens fraktopplysninger.

## JCEX sporingsnummer: slik ser det ut

JCEX publiserer ikke noe nummerformat. Fraktbrevnumrene starter med JCZ og slutter på DH eller IN. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 sifre og DH (eller IN, som i `JCZ1234567890IN`): et fraktbrev fra JCEX. |
| `JCZ123456789DH` | Bare 9 sifre: et feilskrevet nummer, ikke en JCEX-form. |

Små bokstaver og mellomrom spiller ingen rolle i Peek. JCEXs sporing tar opptil 100 numre samtidig, skilt med komma.

**Hvor du finner det.** Ingen JCEX-side sier hvordan nummeret når deg. Selgeren bestiller pakken og oppgir nummeret i sendings-e-posten eller på ordresiden. Hvis du ikke finner det, se [hvordan finne sporingsnummeret](guide:find-tracking-number).

**Et annet nummer.** JCEXs sporing kan vise et annet nummer, `跟踪单号` (sporingsnummer), ved siden av fraktbrevet når JCEX fyller det ut. Peek leser ikke det: når USPS eller Colissimo leverer, vises deres skanninger i JCEXs historikk i stedet.

## JCEX sporingsstatuser forklart

JCEXs sporing er kun på kinesisk, men teksten på hver linje kan være på engelsk, kinesisk eller begge deler, etter en UTC-forskyvning, et klokkeslett og et sted. Linjene folk ser, i den rekkefølgen en pakke vanligvis møter dem, med hva Peek viser mens hver av dem er den nyeste:

| JCEX sier | Hva det betyr for deg | Peek viser |
| --- | --- | --- |
| `Shipment order info received` | Selgeren sendte ordren til JCEX. JCEX har ikke pakken ennå. | «Label created» |
| `Arrive at the delivery point` | JCEXs lager i Kina har mottatt pakken. Ikke ditt lokale utleveringssted. | «In transit» |
| `Item outbound in sorting center` | Den forlot JCEXs sorteringssenter. | «In transit» |
| `Departed from origin facility to airport` | På vei til flyplassen. | «In transit» |
| `Flight dispatched（航班已飞）` | Flyet har lettet. | «In transit» |
| `Flight arrived（航班已落地）` | Den landet i mottakerlandet. | «In transit» |
| `Customs held（清关中）` | Importtoll. Den kinesiske delen sier «fortoller»: ikke nødvendigvis et problem. | «At customs» |
| `Clearance processing complete（清关完成）` | Gjennom tollen. | «In transit» |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Venter på lastebil til utleveringstransportøren. | «In transit» |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Overlevert til utleveringstransportørens depot, ikke til deg. | «In transit» |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Utleveringstransportøren har pakken. | «In transit» |
| `out for delivery` | Ute til levering. | «Out for delivery» |
| `Delivered` | Levert til deg. | «Delivered» |

`The order information has been sent` og `货物电子信息已经收到` betyr det samme som første rad, `到达收货点(包裹已入库)` at et av JCEXs innleveringssteder registrerte pakken. `under clearance` er importtoll og `CUSTOMS CLEARANCE COMPLETE` slutten på den. `InTransit_Arrival` og `InTransit_Departure` markerer en hub i Hongkong, og `turck transferring（卡车运输中）` (JCEXs stavemåte) en pakke på lastebil. Etter overleveringen kommer utleveringstransportørens egne linjer: USPS sine på engelsk, som `Departed USPS Regional Facility`, `In Transit to Next Facility` og `ARRIVAL AT POST OFFICE` (alle «In transit»), Colissimo sine på fransk. Colissimos `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (på det lokale distribusjonskontoret, klargjøres for ruten) vises som «Out for delivery», og `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` som «Delivery attempted». `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` er bare utleveringstransportørens etikett, før den har pakken: «Label created».

Over linjene plasserer JCEXs sporing hver pakke under en samleetikett, forklart i en merknad: `收到信息` (venter på henting), `运输中` (under transport), `到达待取` (venter på utleveringssted), `派送途中` (ute til levering), `投递失败` (mislykket leveringsforsøk), `可能异常` (mulig problem), `运输过久` (under transport lenge uten levering) eller `查询不到` (ingen sporing funnet).

To ting forvirrer folk. JCEX registrerer overleveringen til utleveringstransportørens depot som levert, så siden kan merke en pakke `已签收` (kvittert for) mens den transportøren fortsatt har den: les de nyeste linjene. Og `Arrive at the delivery point` kommer i starten, i Kina, ikke i nærheten av deg.

## Hvem som leverer JCEX-pakker

JCEX leverer ikke selv i landet ditt. Sidene deres sier at småpakker (opptil 2 kg, med fly) leveres av posten, og tyngre ekspresspakker av posten eller et kommersielt budfirma. I historikker lest på JCEXs sporing leverte USPS i USA og Colissimo, pakketjenesten til [La Poste](carrier:la-poste), i Frankrike.

JCEX publiserer ingen regler for leveringsforsøk, hentelapper, utleveringssteder eller hvor lenge en pakke oppbevares: de tilhører utleveringstransportøren, og dens linjer i JCEXs historikk sier hva den gjorde. I én fransk historikk skrev Colissimo at den ikke fikk levert pakken og ville kjøre den ut igjen neste dag (unntatt søndager og helligdager). Peek viser ikke den transportørens eget nummer, så spør selgeren om det hvis du må endre levering.

## JCEX-pakke kommer ikke frem eller sporingen står stille

**Hvem handler.** JCEXs kunder er selgerne som sender med dem. JCEX publiserer ingen reklamasjonsvei for mottakere, så for en forsinket, tapt, skadet eller returnert pakke kontakter du selgeren eller markedsplassen du kjøpte fra.

**Ingen sporing ennå.** JCEXs sporing viser `查询不到` uten linjer både for et nytt fraktbrev den ikke har skannet ennå og for et nummer den ikke kjenner; Peek viser «Waiting for JCEX» imens. Hvis JCEXs svar lister opp fraktbrevet, blir det stående til første skanning uten noen oppfordring om å sjekke nummeret. Hvis JCEX fortsatt ikke kjenner nummeret to dager senere og ingen andre har svart for det, sier Peek fra og legger til at en pakke fra utlandet kan bruke flere dager på å dukke opp. På en Peek-konto sjekkes nummeret deretter på nytt bare 3 og 7 dager etter at det ble lagt til, og etter 14 dager sjekkes det ikke lenger, med mindre pakken oppdateres manuelt eller lenken til den åpnes. Uansett, hvis ingenting endrer seg, sjekk nummeret med selgeren. Hvis `Shipment order info received` fortsatt er eneste linje en dag senere, påpeker Peek at selgeren ikke har overlevert pakken til JCEX ennå: spør selgeren når det skjer.

**Ingen oppdatering.** JCEX sier ikke etter hvor lang tid en pakke regnes som `运输过久`. Hvis ingenting beveger seg, spør selgeren, som bestilte pakken og kan spørre JCEX. Mer i [hvorfor sporing slutter å oppdatere](guide:tracking-not-updating) og [sporing av pakker fra Kina](guide:tracking-from-china); for tollstopp eller importavgifter, som i EU nå omfatter et håndteringsgebyr på 2 € per varetype (gjelder fra 1. november 2026), se [pakker holdt igjen i tollen](guide:customs).

**Levert men ikke der.** Sjekk at leveringslinjen kommer fra utleveringstransportøren, ikke JCEXs overlevering. Hvis den gjør det, se [levert men ikke mottatt](guide:delivered-not-received).

## JCEX telefonnummer og kundeservice

Per 21. oktober 2026 oppgir JCEX ett sett med kanaler, alle i Kina:

- **Telefonlinje**: 400-887-1083, et kinesisk servicenummer, 09:00 til 18:00 kinesisk tid, mandag til fredag. Stengt i helger og på helligdager.
- **E-post**: cs@jcex.com.cn, som bunnteksten på nettstedet kaller sin klageadresse.
- **WeChat**: en kundeservicekonto, oppført i nettstedets bunntekst med samme åpningstider.
- **Hovedkontor**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kina.

Kontaktsiden lister også opp avdelinger rundt om i Kina som betjener selgere, og ingen kontakt for mottakere i utlandet. For bestillingen, spør selgeren; for sluttleveringen, utleveringstransportøren.

## Spor en JCEX-pakke med Peek

[Peek](/) kjenner igjen JCEX med en gang fra et `JCZ…DH`- eller `JCZ…IN`-nummer, som ingen annen transportør i katalogen deler. En track.jcex.com-lenke med `?nums=` og nummeret kan også limes inn. Peek sporer kun JCEXs JCZ-fraktbrevnumre: for et ordrenummer, be selgeren om fraktbrevet.

Peek leser JCEXs egen sporing og viser statusen, historikken med hvert skanns sted på et kart, leveringstidspunktet og mottakerlandet. Den viser en linjes engelske tekst der JCEX har en, og utleveringstransportørens linjer slik den skrev dem, bortsett fra eksakte treff som `Delivered`, som vises med Peeks egne ord. `Arrive at the delivery point` og overleveringen til depotet regnes som under transport, ikke som klare til henting eller levert. Hvert skanns klokkeslett leses etter den klokken JCEX gir det, Kinas eller ditt lands, og vises i din egen tidssone. Rader datert etter oppslaget, og tidslinjen JCEX noen ganger skriver på forhånd frem til overleveringen, er ikke skanninger: Peek utelater dem fra skanningene og viser en rad JCEX gjentar bare én gang. En rad JCEX skrev på forhånd teller aldri som en skanning: den endrer verken status eller forventet dato og sender ingen varsling. Historikken starter da med «JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.» til pakken er levert eller returnert, og «Show them» viser disse radene, tonet ned, hver med «Predicted for» og sin dag så lenge den ikke er kommet ennå, «Written in advance for» når den er passert. Er en av radene en levering der tiden er inne, og ingen skanning sier at pakken er levert eller returnert, legger Peek til under statusen: «JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.»

Fordi JCEX ikke oppgir noen utleveringstransportør og Peek ikke leser det andre nummeret, følger Peek JCEX-nummeret til slutt i stedet for å bytte til USPS eller Colissimo, hvis skanninger kommer gjennom JCEXs historikk. Den viser ingen forventet leveringsdato, tjeneste eller leveringsbevis for JCEX.

Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker den opptil hvert 10. minutt, eller hvert 2. minutt fra kl. 06.00 lokal tid den dagen pakken går ut til levering, mens JCEXs egen sporing svarer (bare via sporingstjenester hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt den dagen); ellers hver time. Den kan varsle deg om hver skanning, bare viktige trinn eller «Delivery only». Etter to dager uten nyheter (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan ikke kontakte JCEX eller selgeren for deg.

## Spørsmål om JCEX-sporing

### Er JCEX seriøst?

Ja. JCEX er merkevaren til Jiacheng International Logistics, grunnlagt i 2000 i Hangzhou i Kina, der Huamao Logistics, et selskap børsnotert i Shanghai, har hatt en eierandel siden 2021. Selskapet sier det er en utpekt logistikkleverandør for plattformer som Alibaba.com, Cainiao og DHgate.

### Hva betyr «Arrive at the delivery point» hos JCEX?

Det betyr at JCEXs lager i Kina har mottatt pakken. Det kommer nær starten av historikken, før flyet, og har ingenting med et utleveringssted nær deg å gjøre.

### Hvorfor sier JCEX levert når jeg ikke har pakken min?

JCEX registrerer overleveringen til utleveringstransportørens depot som levert: linjen `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` betyr at den lokale transportøren nå har den. Vent på den transportørens egne linjer som ender med `Delivered`.

### Hvem leverer JCEX-pakker i USA?

I de amerikanske historikkene lest på JCEXs sporing leverte USPS. Dens linjer, som `ARRIVAL AT POST OFFICE` og `out for delivery`, vises i JCEXs historikk.

### Hvor lang tid tar JCEX på å levere?

På småpakkelinjen oppgir JCEX overfor selgere 13 til 16 virkedager til USA, 8 til 11 til Storbritannia og 9 til 13 til Europa. Butikkens estimat for bestillingen din er det du bør gå etter.

:::sources
- [JCEX: 全球轨迹查询平台 (sporing)](https://track.jcex.com/) – kun kinesisk sporing, opptil 100 numre, samleetiketter og merknader, skanningsformuleringer, observerte utleveringstransportører, tomt annet nummer, overlevering registrert som levert
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – telefonlinje, e-post, åpningstider, hovedkontor, avdelinger
- [JCEX: 佳成国际物流 (forside)](https://www.jcex.com/) – klage-e-post, WeChat-kundeservice, åpningstider, Huamaos eierandel
- [JCEX: 佳成介绍 (om oss)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – grunnlagt 2000, grenseoverskridende nettselgere, Huamao 2021
- [JCEX: Engelsk nettsted](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, plattformer det betjener, klage-e-post
- [JCEX: 国际小包 (småpakker)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – opptil 2 kg, med fly, levert av posten, leveringstider
- [JCEX: 国际快递与快运 (ekspress og frakt)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – levert av posten eller kommersielle budfirmaer
- [Europakommisjonen: EUs tollreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € EU-håndteringsgebyr fra 1. november 2026
- [Europakommisjonen: Veiledning om 3 EUR toll og Unionens håndteringsgebyr](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € per varetype solgt ved fjernsalg, uansett verdi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek viser, nummerform, lager- og overleveringslinjer, skanningsformuleringer, USPS og Colissimos videresendte linjer, rader skrevet på forhånd
:::
