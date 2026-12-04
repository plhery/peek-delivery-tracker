---
title: Yanwen sporing: UL…YP-format og hvem som leverer
description: Spor en Yanwen-pakke (UL…YP, UK…YP, BYS eller YW): hva hver status betyr, hvilken lokal transportør som leverer, leveringstider og Yanwen-kontakt.
slug: yanwen-sporing
published: 2026-10-11
updated: 2026-11-27
---

Et sporingsnummer med to bokstaver (ofte `UL` eller `UK`), 9 sifre og `YP` til slutt — eller `BYS` pluss 9 sifre — tilhører Yanwen, et kinesisk logistikkselskap grunnlagt i Beijing i 1998 som sender nettbestillinger til utlandet og overleverer dem til en lokal transportør for siste etappe. Spor pakken din på Yanwens nettsted, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), eller i feltet over; nummeret kommer fra butikken eller markedsplassen i forsendelsesdetaljene til bestillingen din.

## Yanwen-sporingsnummer: slik ser det ut

Yanwen publiserer ikke noe eksempelnummer og ingen hjelpeside for mottakere. Formene pakkene til Yanwen har, med oppdiktede sifre:

| Nummer | Hvem det tilhører |
| --- | --- |
| `BYS123456789` | BYS og 9 sifre: Yanwen. |
| `UL000000005YP` | To bokstaver, 9 sifre og så YP: Yanwen. UL og UK er vanlige starter. |
| `YWABC123456789012` | YW, tre bokstaver og 12 sifre: siste-etappe-nummeret for en pakke levert i USA. |
| `RR000000005CN` | Samme postlignende form som slutter på CN: [China Post](carrier:china-post), ikke Yanwen. |
| `YT1234567890123456` | Ikke Yanwen, men [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Ikke Yanwen, men [Cainiao](carrier:cainiao), AliExpress’ logistikkreferanse. |

Et postlignende Yanwen-nummer slutter alltid på YP; enhver annen endelse tilhører et annet postvesen. Resultatsiden til Yanwen viser to numre: «Tracking Number», som er Yanwens, og «Last Mile Tracking», som tilhører transportøren som leverer i ditt land. Hvis butikken ga deg det lokale nummeret, svarer Yanwens nettsted på det også. Finner du ikke noe nummer, spør butikken om det.

Yanwens nettsted tar opptil 100 numre om gangen, men selvbetjent sporing dekker bare fraktbrev fra det siste året. Det sporer ikke China Post-produkter.

## Yanwen-sporingsstatuser forklart

Yanwens sporingsside finnes kun på engelsk og kinesisk, og Yanwens egne skanningslinjer er på engelsk i begge. Linjene folk ser, i den rekkefølgen en pakke møter dem:

| Yanwen sier | Hva det betyr for deg |
| --- | --- |
| `Order processed by shipper` | Selgeren har bestilt sendingen. Yanwen har ikke pakken ennå. |
| `Yanwen Pickup Scan` | Yanwen har pakken i Kina. |
| `Yanwen facility - Outbound` | Den har forlatt Yanwens sorteringssenter. |
| `Tendered for Delivery` | Overlevert for reisen til utlandet, minutter etter at den forlot Yanwens sorteringssenter og før eksporttollen. Til tross for ordene er det ikke en utleveringsrunde. |
| `International shipment release - Export` | Eksporttollen i Kina er ferdig. |
| `Port of departure - Departure` | Overlevert til flyselskapet og fløyet ut. |
| `Port of destination - Arrival` | Ankommet i eller nær landet ditt. |
| `International shipment release - Import` | Importtollen har frigitt den. |
| `Batch delivery to carrier` | Overlevert til den lokale transportøren. Dens skanninger følger. |
| `Parcel is out for delivery.` | På vei til deg (Yanwens egen amerikanske tjeneste). |
| `<User not at home>` | Et leveringsforsøk mislyktes, videresendt fra den lokale transportøren. |
| `Delivered.` | Levert, med ordene til en lokal transportør. |

`Order Submited.` og `Waybill Generated` betyr det samme som første rad: bare etiketten finnes, og pakken har kanskje ikke forlatt selgeren. `Shipping Order Created.` er en partners ordremelding: Peek beholder trinnet pakken allerede hadde. `Pick up by local carrier at destination port` betyr det samme som `Batch delivery to carrier`. Etter det er linjene den lokale transportørens egne, noen ganger med landsprefiks eller et depotnavn i klammer: for eksempel USPS’ `Out for Delivery` eller `Delivered, In/At Mailbox`. Én lokal transportørs linjer kommer i store bokstaver uten navn: `ARRIVE TRANSITHUB` (dens transithub), `TASK ASSIGNED` (leveringsoppdraget) og `ORDER SORTED` (sorteringen), alle «In transit» i Peek. I Italia er `First parcel scan along Poste Italiane’s logistic network` Poste Italianes første skanning etter Yanwens overlevering, ikke en ny henting («In transit»). USPS’ `Shipping Label Created, USPS Awaiting Item` kan dukke opp mens pakken fortsatt er i Kina: det er bare USPS’ registrering av etiketten, så Peek beholder trinnet pakken allerede hadde og viser ikke noe sted for det. DHLs `The recipient has selected a Packstation as the new delivery address.` kan også komme mens pakken fortsatt er i Kina: den registrerer bare at du valgte en DHL Packstation til levering, og Peek behandler den på samme måte.

Noen pakker overleveres til China Post etter `Yanwen facility - Outbound`. Yanwen videreformidler da China Posts skanninger på kinesisk, som forklares på [China Post](carrier:china-post)-siden; `中国邮政已收取邮件` er den overleveringen. `【…】退回，备注:安检退回` betyr at et sorteringssenter sendte pakken tilbake ved sikkerhetskontrollen sin og håndterer den før den sendes videre: det er ikke en retur til selgeren. Peek viser det som «Needs attention».

Over skanningene plasserer Yanwen hver pakke i en kategori. `Info_Received` er etikettfasen. `In_Transportation` dekker alt fra flyturen til tollen og den lokale etappen. `End_of_Tracking` betyr at Yanwen sluttet å følge pakken: det sier ingenting om hvor pakken er, og er verken en levering eller et tap. `Not_Found`, med linjen `No information was found`, betyr at Yanwen ikke har noe under det nummeret. En levert pakkes rad viser hvor mange dager det tok, som «Delivered（7d）».

## Yanwen-levering, henting og mislykket levering

Yanwen leverer ikke i Europa selv: de sier at de samarbeider «med lokale transportører om å utføre siste-etappe-leveringen av pakker». Når de navngir den transportøren, viser resultatsiden en notisboks med «Distributor», «Distributor Website» og «Contact Number». For noen pakker er boksen tom.

Hvem som leverer avhenger av landet og butikkens valg av tjeneste. Yanwens produktliste nevner for eksempel britiske linjer via [Royal Mail](carrier:royal-mail), Yodel, Hermes og [Evri](carrier:evri). I USA har pakker sporet på Yanwens nettsted blitt levert av [USPS](carrier:usps), [UniUni](carrier:uniuni) eller YanwenExpress, et amerikansk siste-etappe-selskap hvis nettsted ikke sier om det er knyttet til Yanwen (se [YWE](carrier:ywe)), og i Canada av Emile eller UniUni. I Australia overleverer Yanwen pakkene sine i partier til [J&T Express Australia](carrier:j-and-t-au) ved ankomsthavnen; J&Ts skanninger vises deretter i Yanwens historikk, og Peek viser J&Ts henting som «In transit».

Forsøk, hentelapper, ombooking og hvor lenge en pakke blir liggende følger den lokale transportørens regler: Yanwen publiserer ingen. `Available_For_Pick_Up` betyr at pakken venter på et hentested; `Undelivered` betyr at levering mislyktes. Bruk nummeret «Last Mile Tracking» og kontakten i notisboksen for å be den transportøren om en ny levering.

På resultatsiden viser hver skanning sin GMT-forskjell.

## Yanwen-pakke oppdateres ikke, tapt eller returnert

**Ingen sporing ennå.** Mens pakken er på `Info_Received`, har selgeren laget en etikett men kanskje ikke levert den inn. Spør butikken når den ble sendt.

**Står fast i dagesvis.** Når pakken er hos den lokale transportøren, sjekk den lokale transportørens egen sporing med nummeret «Last Mile Tracking». Mer i [hvorfor sporingen slutter å oppdatere seg](guide:tracking-not-updating).

**Levert, men ikke der.** Den lokale transportøren utførte leveringen, så begynn der, deretter butikken. Se [levert men ikke mottatt](guide:delivered-not-received).

**Tapt, skadet eller returnert.** Yanwen publiserer verken reklamasjonsprosess, frist eller erstatning for mottakere. Nettstedene deres er for selgere, og butikken eller markedsplassen har kontrakten med Yanwen, så be dem om refusjon eller ny pakke. `Exception` og `Returned` er Yanwens kategorier for disse tilfellene.

**Eldre pakker.** Fraktbrev faller ut av selvbetjent sporing etter et år; Yanwens kunngjøring sier at en medarbeider på telefonlinjen fortsatt kan slå dem opp.

## Yanwen kontaktnummer og kundeservice

Yanwen oppgir disse kanalene:

- **Telefonlinje**: 400-108-5656, mandag til lørdag kl. 9.00–18.00, ifølge den kinesiske kontaktsiden. Et 400-nummer er et kinesisk servicenummer; Yanwen sier ikke om det fungerer fra utlandet eller hvilke språk som snakkes.
- **E-post**: marketing@yw56.com.cn, den eneste adressen på den engelske siden. Yanwen kaller den ikke en støtteadresse.
- **Andre kanaler**: en nettchat nederst til høyre på yw56.com.cn, en kundeportal og en WeChat-konto, alt på kinesisk og rettet mot selgere.
- **Siste etappe i USA**: kundestøttesiden til YanwenExpress viser verken telefonnummer eller e-postadresse.

Yanwen publiserer ingen kontakt for noe europeisk land. For bestillingen er butikken eller markedsplassen raskere; for selve leveringen bruker du transportøren og nummeret i notisboksen.

## Spor en Yanwen-pakke med Peek

[Peek](/) gjenkjenner BYS-numre, YP-numre og amerikanske YW-numre med én gang. Et YP-nummer med feil kontrollsiffer blir ikke gjenkjent som Yanwens: velg Yanwen med «Change». En lenke fra track.yw56.com.cn med `nums=` leses som Yanwen uansett hvilket nummer den inneholder, så den fungerer for det lokale nummeret også.

Den viser statusen, historikken med by eller region for hver skanning på et kart, leveringstiden, mottakerlandet og den lokale transportøren med nummeret dens («Delivery with» den transportøren, eller «Announced to …, not received yet» mens den transportøren bare har forhåndsmeldingen uten egen skanning). Når Yanwen navngir en lokal transportør i Peeks liste og nummeret passer til den, spør Peek den transportøren og bytter til den så snart den viser nyere fremgang. Yanwen gir ingen forventet leveringsdato; Peek viser intet hentested og utelater ordrereferanser, kontakter og postnumre.

Skanningstider leses med Yanwens GMT-forskjeller og vises i enhetens tidssone, og gjentatte skanninger fjernes. Et videresendt USPS-steg `In Transit to Next Facility` datert ved midnatt viser bare dagen, siden USPS bare daterer de stegene med dag. `Delivered` og `Out for delivery` vises med Peeks egne ord; andre linjer slik de er skrevet, inkludert `Delivered.`. Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil annethvert minutt fra kl. 6.00 lokal tid på dagen pakken går ut til levering, mens Yanwens egen sporing svarer; ellers hver time. Gjennom sporingstjenester er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen under samme vilkår. Når en annen transportør tar over leveringen, følger Peek den transportørens eget tempo. Den kan varsle deg om hver skanning, bare viktige trinn eller «Delivery only». Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan ikke kontakte Yanwen eller butikken for deg.

## Spørsmål om Yanwen-sporing

### Hva betyr et sporingsnummer som slutter på YP (som UL…YP)?

To bokstaver (ofte `UL` eller `UK`), 9 sifre og `YP` er Yanwens postlignende sporingsformat — `YP` står for Yanwen heller enn et lands postvesen. Yanwen håndterer reisen ut av Kina og overleverer pakken til en lokal transportør i landet ditt, som kan tildele et nytt sporingsnummer for siste etappe.

### Hvor er Yanwen-pakken min?

Den siste skanningen viser trinnet og, når det er registrert, en by eller region. Når `Batch delivery to carrier` vises, har en lokal transportør i landet ditt pakken: sjekk Yanwens resultatside eller Peek for navnet på den transportøren og sporingsnummeret for siste etappe.

### Hva betyr Yanwen facility - Outbound?

Pakken har forlatt Yanwens sorteringssenter i Kina. Deretter kommer `Arrived at domestic terminal station`, eksporttoll (`International shipment release - Export`) og den internasjonale flyvningen.

### Er Yanwen ekte?

Ja. Yanwen er et logistikkselskap grunnlagt i Beijing i 1998 som ble anbefalt logistikkleverandør for AliExpress og eBay i 2015, og sender grenseoverskridende pakker der lokale transportører tar seg av siste etappe.

### Hvor lang tid bruker Yanwen på å levere?

Yanwen publiserer ingen leveringstider for mottakere, så gå etter leveringsestimatet butikken eller markedsplassen viser på bestillingen din. Selvbetjent sporing dekker fraktbrev fra det siste året; for pakker fra Kina generelt, se [spore en pakke fra Kina](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – sporingsside, språk, resultatkolonner, kategorier, notisboks, telefonlinje
- [Yanwen: 燕文追踪 (sporing, kinesisk)](https://track.yw56.com.cn/) – skanninger på engelsk, China Post-merknad
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – selskap, 1998 Beijing, siste etappe via lokale transportører, telefonlinje, e-post
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress og eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – telefonlinje, e-post
- [Yanwen: 联系我们 (kontakt oss)](https://www.yw56.com.cn/webfile/联系我们/) – telefontider, produktlinjer via Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (offisielle sporingskanaler)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numre, ettårsgrense, telefonoppslag, chat, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – siste-etappe-levering i USA
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – intet telefonnummer eller e-postadresse
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek viser, J&T Express Australias skanninger etter partioverlevering, DHLs Packstation-varsel, en lokal transportørs skanninger i store bokstaver, Poste Italianes første skanning
:::
