---
title: China Post sporing: nummer, statuser og hvem som leverer
description: Spor en pakke fra China Post eller EMS som slutter på CN: UPU S10-typer (L, R, C, E, U), kinesiske statuser, overlevering til lokal post og 11183/11185.
slug: china-post-sporing
published: 2026-11-29
updated: 2026-11-29
---

Spor en pakke fra China Post eller EMS som slutter på `CN` (to bokstaver, ni sifre og `CN`, det internasjonale postformatet UPU S10) på ems.com.cn eller i feltet ovenfor. Fordi UPU tillater bare ett S10-nummer per sending, leverer ditt eget nasjonale postvesen — USPS i USA, Royal Mail eller Parcelforce i Storbritannia, An Post i Irland, Canada Post i Canada eller Australia Post i Australia — under det samme nummeret når pakken har forlatt Kina; for formelle henvendelser krever China Post at avsenderen spør sitt lokale postkontor (China Posts linjer: 8610 11183 for EMS, 8610 11185 for Postal Business).

## China Post sporingsnummer: hvordan det ser ut

Et China Post-nummer består av to bokstaver, ni sifre og `CN`: det internasjonale postformatet fastsatt av Verdenspostforeningen (UPU). Den første bokstaven forteller hva slags sending det er. Med oppdiktede sifre:

| Nummer | Hva det er |
| --- | --- |
| `LT000000005CN` | L: en sporet småpakke (brevpost). |
| `RR000000005CN` | R: rekommandert brevpost. |
| `CP000000005CN` | C: en pakke. |
| `EA000000005CN` | E: EMS, China Posts ekspresstjeneste. |
| `UA000000005CN` | U: en småpakke med varer «without customer-oriented tracking», med UPUs egne ord. Ikke regn med skanninger i ditt land. |
| `ZS12345678501` | ZS, ZC eller ZA og 11 sifre: besvares også av China Posts sporing. |
| `LP12345678901234` | Ikke China Post: en logistikkreferanse fra [Cainiao](carrier:cainiao) (AliExpress). |
| `YT1234567890123456` | Ikke China Post, men [YunExpress](carrier:yunexpress). |

Det siste av de ni sifrene er et kontrollsiffer, så et feilskrevet siffer gjør nesten alltid nummeret ugyldig. UPU tillater bare ett slikt nummer per sending, og derfor fungerer det samme nummeret på ditt eget postvesens nettsted så snart pakken ankommer landet ditt.

For enkelte sendinger ber China Posts sporing om de fire siste sifrene i et kontakttelefonnummer på sendingen.

## Forklaring på sporingsstatusene til China Post

China Post skriver skanningene sine på kinesisk. Stedsnavn står i klammer, her vist som `【…】`: et kinesisk sorteringskontor eller, i utlandet, landets navn på kinesisk, som `【英国】` for Storbritannia eller `【美国】` for USA. I rekkefølgen en pakke møter dem:

| China Post skriver | Hva det betyr for deg |
| --- | --- |
| `已揽收` | Mottatt: China Post har pakken. |
| `邮件到达【…】` | Den har nådd et postkontor eller sorteringssenter hos China Post. |
| `邮件离开【…】，正在发往下一站` | Den har forlatt det kontoret på vei til neste stopp. |
| `【…】退回，备注:安检退回` | Et sorteringssenter returnerte den i sikkerhetskontrollen og behandler den før den sendes videre; den er ikke på vei tilbake til avsenderen. Peek viser «Needs attention». |
| `送交出口海关` | Fremstilt for kinesisk eksporttoll. |
| `出口海关/留存待验` | Tilbakeholdt av eksporttollen for inspeksjon. |
| `出口海关/放行` | Eksporttollen har frigitt den. |
| `【…】已出口直封` | Lukket i en eksportforsendelse ved et av Kinas internasjonale utvekslingskontorer. |
| `已交承运商运输` | Overlevert til en transportør. |
| `航空公司接收`, `航空公司启运` | Et flyselskap tok imot den og fløy deretter av gårde med den. |
| `飞机进港` | Flyet landet. |
| `到达寄达地处理中心` | Den nådde behandlingssenteret i ditt land. |
| `送交境外进口海关` | Fremstilt for tollen i ditt land. |
| `境外进口海关留存待验` | Tollen der holder den igjen for kontroll. |
| `寄达地海关允许进口` | Tollen slapp den inn. |
| `离开【…】处理中心` | Den forlot det senteret. |
| `已到达【…】投递局` | Den nådde ditt utleveringskontor. |
| `【…】安排投递`, `邮件正在派送中` | Ute til levering. |
| `已试投/投递失败` | Posten din forsøkte å levere den og mislyktes. |
| `【…】已妥投`, `已签收` | Levert. |
| `已退回` | Returnert til avsenderen. |

De siste skanningene kommer fra postvesenet i ditt land, videresendt av China Post, noen ganger først etter leveringen. Ditt eget postvesens sporing med det samme nummeret har den siste etappen fra første hånd.

## Hvem som leverer China Post-pakker i ditt land

China Post flyr pakken ut; i ditt land tar det nasjonale postvesenet over, gjennom tollen og frem til døren din:

- **USA**: [USPS](carrier:usps).
- **Storbritannia**: [Royal Mail](carrier:royal-mail). Det fører pakken gjennom britisk toll og gir deg beskjed hvis mva. eller toll skal betales. EMS-numre (som begynner på E) går i stedet til [Parcelforce](carrier:parcelforce), Storbritannias EMS-operatør.
- **Irland**: [An Post](carrier:an-post). Siden 1. november 2026 legger EU til et håndteringsgebyr på 2 € per varetype; hvis butikken ikke krevde det i kassen, ber An Post om det, sammen med toll og eventuell mva., før levering.
- **Canada**: [Canada Post](carrier:canada-post). Slå opp nummeret i Track-verktøyet; hvis ingenting dukker opp, ber Canada Post deg få avsenderen til å etterlyse det hos sitt lands postvesen.
- **Australia**: [Australia Post](carrier:australia-post). Det oppgir at sporing av sendinger fra utlandet avhenger av tjenesten som ble brukt i avsenderlandet, og at tollen kan ta opptil 15 dager.

Leveringsforsøk, hentemeldinger og hvor lenge en pakke blir liggende på postkontoret følger reglene til ditt eget postvesen; se siden deres og [mislykket levering](guide:missed-delivery). En pakke som blir liggende [uavhentet](guide:uncollected-parcel) går tilbake til avsenderen. Toll, avgifter og håndteringsgebyrer på pakker fra utlandet finner du i [pakker som holdes i tollen](guide:customs).

## China Post-sporing oppdateres ikke, tapt eller returnert

**Ingen skanninger ennå.** China Post viser ingenting før de har skannet pakken; før det har butikken bare laget en etikett. Spør butikken når den leverte inn pakken. Peek viser «Waiting for China Post» i mellomtiden. Hvis China Post fortsatt ikke viser noe for nummeret to dager senere og ingenting annet har svart på det, viser Peek «After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.»

**Stille etter at den forlot Kina.** Mellom flyreisen og den første skanningen hos ditt postvesen kan det gå dager uten nytt. Sjekk sporingen hos ditt eget postvesen med det samme nummeret. Et nummer som begynner på U får kanskje aldri skanninger i ditt land. Mer i [hvorfor sporing stopper å oppdatere](guide:tracking-not-updating) og [spore en pakke fra Kina](guide:tracking-from-china).

**Levert, men ikke der.** Det var posten din som leverte den, så start med deres sporing og leveringsbevis, deretter butikken. Se [levert, men ikke mottatt](guide:delivered-not-received).

**Tapt eller skadet.** China Post oppgir at «for formal inquiry of all international items, the sender shall go to local post office». USPS, Canada Post og Australia Post henviser også mottakere til avsenderen, som spør postvesenet i avsenderlandet. Gi derfor beskjed til butikken eller markedsplassen og be om refusjon eller en ny pakke; se [tapte pakker](guide:lost-parcel).

**Returnert.** `已退回` betyr at pakken er på vei tilbake til avsenderen. Spør butikken hva den vil gjøre; se [returnert til avsender](guide:returned-to-sender).

## China Post kontaktnummer og kundeservice

Slik det sto på China Posts engelske nettsted 10. november 2026, oppgir det disse linjene:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post opplyser ikke hvilke språk de snakker. En formell etterlysning må komme fra avsenderen, så butikken er raskere. For levering, ny levering eller toll, kontakt ditt eget postvesen.

## Spore en China Post-pakke med Peek

[Peek](/) gjenkjenner to bokstaver, ni sifre og `CN` som China Post med en gang når kontrollsifferet stemmer, med mindre det starter med YY: det er numrene til YYpost. Med feil kontrollsiffer tar ikke Peek det for China Post, og hvis du velger China Post, sier det at China Post «doesn’t issue numbers like this one»: sjekk nummeret i butikkens e-post. Et ZS-, ZC- eller ZA-nummer med 11 sifre gjenkjennes også som China Post med en gang. Lim inn et hvilket som helst annet nummer likevel: Peek følger mer enn 5 500 transportører. Hvis det ender på feil transportør, velger du China Post med «Change».

Peek leser China Posts egen sporing. Når China Post ber om telefonsifre, prøver Peek i stedet den offentlige forhåndsvisningen på ems.com.cn; Peek ber deg aldri om dem. Hvis forhåndsvisningen også avslår og ingen sporingstjeneste har pakken, sier Peek at mer informasjon trengs: slå opp nummeret på China Posts nettsted med de fire sifrene. China Post gir besøkende bare de tre nyeste skanningene, så Peek legger til innleveringsdatoen når China Post oppgir den, og henter en mer fullstendig historikk fra sporingstjenester når én av dem har den.

Det viser status, historikken med kontoret for hver skanning (et kontor skrevet på kinesisk navngitt med byen sin, eller slik det står når Peek ikke kan plassere det) og destinasjonslandet. Skanninger vises på engelsk der Peek kjenner China Posts formulering, ellers på kinesisk. China Post tidfester sine egne skanninger etter kinesisk tid, selv ankomsten i ditt land; de senere skanningene de kopierer fra ditt nasjonale postvesen beholder vanligvis lokal tid der. Peek viser hver skanning i enhetens tidssone; på peektracker.com og i iPhone- og Android-appene avsluttes historikken med «Times are in your time zone:» og navnet på den. China Post gir ingen forventet leveringsdato, vekt eller hentested, og Peek fjerner tjenestenavn, kontakter, avsender- og mottakerdetaljer, budenes navn og telefonnumre samt kartkoordinater.

For et nummer som slutter på `CN`, så snart China Post navngir landet ditt, spør Peek også ditt nasjonale postvesen med det samme nummeret (USPS, Royal Mail, An Post, Canada Post eller Australia Post; Parcelforce for EMS-numre til Storbritannia) og bytter til det når det viser ferske skanninger, mens China Posts historikk beholdes. Hvis China Post ikke navngir noe land, går Peek ut fra ditt eget: i iPhone- og Android-appene regionen som er satt på telefonen din; på peektracker.com landet du la til pakken fra.

Peek sjekker China Post hver time, også når pakken er ute til levering, og en manuell oppdatering venter like lenge (bare via sporingstjenester hver time og hver 3. time etter en stille dag); etter sju dager uten nytt på «Label created» sjekker Peek hver 6. time. Når postvesenet ditt overtar leveringen, følger Peek tempoet til transportøren som leverer pakken. Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Peek kan varsle deg om «Every scan», «Important steps» eller «Delivery only». Det kan ikke kontakte China Post, posten din eller butikken for deg.

## Spørsmål om sporing hos China Post

### Hvor er China Post-pakken min?

Sjekk den siste skanningen: et kinesisk sorteringskontor i klammer (`【…】`) betyr at den fortsatt er i Kina; så snart `到达寄达地处理中心` dukker opp, har den nådd landet ditt, og du kan følge det samme `CN`-nummeret på ditt eget nasjonale postvesens nettsted.

### Hvorfor oppdateres ikke China Post-sporingen min?

Sporingen tar vanligvis en pause under den internasjonale flyreisen eller importtollen mellom China Posts eksportskanning og ditt nasjonale postvesens første skanning. Merk at numre som begynner på `U` (`UA…CN`) er UPU-småpakker uten kundeorientert sporing og kanskje ikke får skanninger i utlandet.

### Hvor lang tid tar China Post på levering?

Leveringstiden avhenger av valgt tjeneste (EMS ekspress sammenlignet med standard brevpost eller pakke) og mottakerlandet, så følg anslaget som vises på bestillingen din i butikken eller på markedsplassen.

### Hva betyr 已妥投 i China Post-sporingen?

Det betyr levert (for eksempel `【英国】已妥投` = levert i Storbritannia). Fordi ditt lokale nasjonale postvesen sto for den endelige leveringen, sjekker du deres sporing og leveringsbevis først hvis ingenting har kommet frem: se [levert, men ikke mottatt](guide:delivered-not-received).

### Hvem leverer China Post-pakker i USA, Storbritannia, Irland, Canada eller Australia?

Ditt nasjonale postvesen under nøyaktig det samme `CN`-nummeret: USPS i USA, Royal Mail i Storbritannia (Parcelforce for `E…CN` EMS-sendinger), An Post i Irland, Canada Post i Canada og Australia Post i Australia.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – statseid nasjonalt postvesen
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – EMS-merkevare
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – sporingssider, formelle henvendelser fra avsenderen
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – numre for Logistics and EMS og Postal Business
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – nummerformat, tjenestebokstaver, U-serien uten sporing, ett nummer per sending
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail tar varer gjennom britisk toll og opplyser om mva. eller toll skal betales
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € per varetype fra 1. november 2026, betalt i kassen eller til posttjenesten før levering
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – pakker til Canada, avsenderen undersøker, tidsrammer
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – sporing avhenger av tjenesten i avsenderlandet
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – opptil 15 dager
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – sendinger fra utlandet: etterlysning gjennom avsenderens postvesen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – China Posts skanningsformuleringer, kontroll av telefonsifre, den offentlige forhåndsvisningen i nettleser og hva Peek viser
:::
