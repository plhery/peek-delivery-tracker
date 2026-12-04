---
title: Spor HuaHan Logistics: HHW…YQ-numre og hvem der leverer
description: Spor en HuaHan Logistics (华翰物流)-pakke fra Kina: hvordan et HHW…YQ-nummer ser ud, hvad scanningerne betyder, og hvordan du finder den lokale transportør.
slug: huahan-spor-pakke
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, også HuaHan Express eller 华翰速递) er en kinesisk transportør, der flyver pakker ud af Kina og overdrager dem til en lokal transportør i modtagerlandet, som leverer dem. Hvis en butik har sendt din ordre med HuaHan, så led efter et nummer, der begynder med HHW og slutter med YQ, og indsæt det i feltet ovenfor. HuaHans egen sporing findes på dens hjemmeside, hh-exp.cn, og kan nævne den transportør, der leverer nær dig, sammen med den transportørs nummer til din pakke.

## HuaHan sporingsnummer: sådan ser det ud

Peek kender HuaHans fragtbreve som HHW, to bogstaver, ti cifre og YQ — 17 tegn i alt. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, to bogstaver, ti cifre og YQ: et HuaHan-fragtbrev. |
| `HHWCN482910573YQ` | Kun ni cifre: ikke HuaHans format. Tjek, om der mangler et ciffer. |
| `WNBAA4829105736YQ` | Slutter også på YQ, men begynder med WNB: et nummer fra [WanbExpress](carrier:wanbexpress). |
| `JXCAA4829105736YQ` | JXC forrest: et nummer fra [Juxi Express](carrier:juxi-express). |

Mange kinesiske speditører afslutter deres fragtbreve med YQ, hver med sine egne bogstaver forrest: HHW er det, der kendetegner HuaHan, og ingen anden transportør i Peeks katalog bruger det. Mellemrum, bindestreger og små bogstaver betyder ikke noget, når du indsætter nummeret i Peek.

**Hvor du finder det.** Butikken giver nummeret i sin forsendelsesmail eller på din ordreside. Hvis du ikke kan finde det, se [sådan finder du dit sporingsnummer](guide:find-tracking-number).

**Et andet nummer.** HuaHans sporing kan også vise den lokale transportørs eget nummer til pakken. HuaHan tilføjer af og til et suffiks efter en understregning, som transportørens nummer ikke har: udelad det, når du slår nummeret op på den transportørs side.

## HuaHan sporingsstatusser forklaret

HuaHans sporer oplister hver scanning med tidspunkt, formulering og sted, nyeste først. Dens egne scanninger er på engelsk, nogle med kinesisk først. Her er de i den rækkefølge, Peeks kode oplister dem:

| HuaHan skriver | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Butikken har sendt pakkens oplysninger til HuaHan. HuaHan har ikke pakken endnu. | "Label created" |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHans center i Kina har pakken: i de historikker, Peeks kode har, i Shenzhen. | "Received by carrier" |
| `快件操作完成 Shipment departed from facility` | Behandlet og på vej ud fra det center. | "In transit" |
| `Transfer to Origin airport` | På vej til lufthavnen. | "In transit" |
| `Export customs clearance completed` | Eksporttolden på vej ud er klaret. Ikke dit lands told. | "In transit" |
| `Departed from airport of Origin` | Flyet er lettet. | "In transit" |
| `Import Customs clearance started` | Tolden i modtagerlandet har den. | "At customs" |
| `Arrived at destination airport` | Flyet er landet i modtagerlandet. | "In transit" |
| `Import Customs clearance completed` | Importtolden har frigivet den. | "In transit" |
| `Has been given to local carrier` | HuaHan har overdraget den til transportøren, der leverer. Den transportørs egne linjer følger. | "In transit" |

**Den lokale transportørs linjer.** Efter overdragelsen videreformidler HuaHans sporer den lokale transportørs scanninger. Peek læser dem ud fra HuaHans kode for trinnet, hvor der findes en, eller ud fra deres ordlyd. Formuleringer, Peeks kode har mødt og tilskriver den transportør:

| Efter overdragelsen | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Den lokale transportør har pakken. | "In transit" |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | På den lokale transportørs lager eller i et sorteringscenter, eller stadig der. | "In transit" |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | På den lokale transportørs hub i Ungarn og derefter på vej mellem dens hubs. | "In transit" |
| `In Transit, Picked Up` (fulgt af DPD's tyske `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | På DPD's leveringsdepot: ankomstscanningen der, ikke en afhentning hos dig, og derefter en scanning for hver dag pakken venter der. | "In transit" |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | På leveringsruten. | "Out for delivery" |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | På leveringsruten, med ordene fra [Sameday](carrier:sameday), en kurér i Rumænien og Bulgarien. | "Out for delivery" |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD forsøgte at levere den uden held. Med den længere linje går pakken videre til en pakkeshop. | "Delivery attempted" |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Efter det forsøg har DPD lagt pakken i et afhentningssted, så du kan hente den. | "Ready for pickup" |
| `The parcel has been successfully delivered.` | Leveret. | "Delivered" |

HuaHan registrerer den lokale transportørs scanninger for udkørsel til levering, afhentningssted og levering under sine egne koder, og Peek viser dem som "Out for delivery", "Ready for pickup" eller "Delivered", medmindre ordene angiver et andet trin: HuaHan lægger også USPS' afgang fra et distributionscenter under sin kode for udkørsel til levering.

**To linjer, der forvirrer folk.** `We will pick up your parcel from the sender soon.` kan dukke op i starten, endda før HuaHan har modtaget pakken i Kina: det er den lokale transportørs melding om, at den har fået besked om pakken, ikke en afhentning hos dig. Peek viser "Label created". `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` er den transportørs notering af en omdirigering, du bad om, også skrevet mens pakken stadig er i Kina. Den flytter intet, og Peek giver den ikke en egen status.

**Data, ikke scanninger.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, nogle gange uden punktum til sidst, er DHL's registrering af pakkens data til den sidste strækning, videresendt før HuaHan har pakken i Kina eller efter at den har forladt landet. `货物电子信息已经收到` (varens elektroniske data modtaget) på kinesisk er ordrens data og kan komme, efter HuaHan har pakken. Ingen af delene er en bevægelse: Peek viser "Label created" eller beholder den status, pakken allerede havde.

**Én scanning, to linjer.** HuaHans sporer kan opliste en af den lokale transportørs scanninger to gange på samme tidspunkt: med den transportørs ord og sted, og uden sted med HuaHans generelle ord såsom `Delivered, Parcel was delivered successfully`. Peek beholder linjen med stedet.

**Med post.** HuaHan kan også sende en pakke via China Post. Dens sporer videreformidler da China Posts scanninger på kinesisk med kontoret i 【】, og senere modtagerlandets posts scanninger som China Post kopierer dem. Peek viser dem på kinesisk, som HuaHan videreformidler dem:

| HuaHan videreformidler | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post har fået pakken fra HuaHan: herfra går den med post. | "In transit" |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sorteret ved, ankommet til eller forladt et China Post-kontor i Kina, nævnt i 【】. | "In transit" |
| `送交出口海关` | Overdraget til eksporttolden i Kina. Ikke dit lands told. | "At customs" |
| `出口海关/放行` | Eksporttolden har frigivet den. | "In transit" |
| `已交承运商运输` | Overdraget til flyselskabet, som flyver den til udlandet. | "In transit" |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Ankommet til modtagerlandet, dets posts behandlingscenter eller et transitkontor på vejen. | "In transit" |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Tilbageholdt til dit lands importtold; i parentesen står, at den afventer forelæggelse for grænse- eller sikkerhedsmyndighederne. | "At customs" |
| `境外进口互换局留存`, `送交境外进口海关` | Opbevaret ved modtagerpostens udvekslingskontor og derefter overdraget til importtolden. | "At customs" |
| `寄达地海关允许进口（无需缴税）` | Importtolden har ladet den komme ind uden told at betale. | "In transit" |
| `离开【…】处理中心`, `已到达【…】投递局` | Forladt behandlingscentret i landet nævnt i 【】, derefter ankommet til leveringskontoret. | "In transit" |

**Gennem Landmark Global.** For visse pakker videresender HuaHans sporer linjerne fra [Landmark Global](carrier:landmark-global) på engelsk. De første to kommer, før HuaHan har pakken i Kina; de øvrige følger Landmark Globals overdragelse til [bpost](carrier:bpost)s netværk, som leverer:

| HuaHan videresender | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipment Data Uploaded` | Landmark Globals registrering af afsenderens data. Ikke en bevægelse. | "Label created" |
| `Processed` | Landmark Globals behandling i samme minut som den registrering. Ikke en modtagelse af pakken: en meddelelse, og Peek beholder trinnet før den. | Trinnet før |
| `Incoming scan at facility` | Et depot har pakken efter overdragelsen til bposts netværk. | "In transit" |
| `Outgoing scan at facility` | Den har forladt det depot. Leveringsruten kan stadig være dage væk. | "In transit" |
| `Out for delivery (On the way)` | På leveringsruten. | "Out for delivery" |
| `Delivery attempt (Delivery not possible)` | En leveringsrute, der ikke fik den leveret. | "Delivery attempted" |

HuaHan placerer `Outgoing scan at facility` under sin kode for udkørsel til levering, men ordene angiver afgang fra et depot, så Peek viser "In transit".

## Hvem leverer HuaHan-pakker

Efter `Has been given to local carrier` leverer en transportør i modtagerlandet pakken, og HuaHans sporer kan navngive den og give dens nummer.

**Hvad Peeks kode viser.** En HuaHan-historik viser Sameday som leverende: dens linje om udkørsel til levering henviser til SAMEDAY-appen. Peeks kode forventer også [USPS](carrier:usps)-numre fra HuaHan: når HuaHan opgiver USPS' lange etiketstregkode, beholder Peek USPS' eget sporingsnummer derfra. [DHL](carrier:dhl) er booket til sidste strækning på visse pakker: datalinjen citeret ovenfor er dens registrering af afsenderens data. DPD leverer nogle: dens depotscanninger såsom `In Transit, Scanned By DPD At parcel delivery centre.` findes i tabellen ovenfor. [CTT Express](carrier:ctt-express) meldes til sidste strækning på andre: HuaHans sporer videreformidler dets melding `Pendiente de recepción en CTT Express` ("afventer modtagelse hos CTT Express") minutter efter HuaHans ankomstscanning i Kina, efter Madrid-tid, og Peek viser "Label created". Andre går gennem [Landmark Global](carrier:landmark-global): HuaHans sporer videresender dets linjer fra registreringen af afsenderens data til leveringsruten, og efter Landmark Globals overdragelse leverer bposts netværk (se "Gennem Landmark Global" ovenfor). Ud over disse knytter koden ingen transportør til noget land: Peek går efter den, HuaHan nævner for din pakke.

**Leveringsforsøg og afhentning.** Forsøg, anmeldelser samt hvor og hvor længe en misset pakke venter følger den lokale transportørs regler: spørg den transportør med dens nummer for at ændre leveringen. Se [misset levering](guide:missed-delivery) og [uafhentede pakker](guide:uncollected-parcel).

**Told i EU.** Varer købt online uden for EU bærer en told på €3 pr. varetype på pakker med værdi op til €150 siden 1. juli 2026 samt et EU-håndteringsgebyr på €2 pr. varetype uanset værdi siden 1. november 2026. En varetype er varer med samme toldklassificering, beskrivelse og, hvor påkrævet, oprindelse. Peek kunne ikke tjekke, om HuaHan opkræver disse hos sælgeren på forhånd: spørg butikken, om din pris inkluderede dem. Andre steder afhænger det, du skylder, af dit land. Se [pakker tilbageholdt i tolden](guide:customs).

## HuaHan-pakke ankommer ikke eller sporingen står stille

**Nummer ikke fundet.** Når HuaHan ikke har nogen registrering for nummeret, svarer sporeren 没有找到记录 ("ingen registrering fundet"), og Peek viser "Waiting for HuaHan Logistics" og bliver ved med at tjekke. Hvis HuaHan stadig ikke kender nummeret to dage senere, og intet andet har svaret på det, viser Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.". Tjek nummeret mod sælgerens besked tegn for tegn: HHW, to bogstaver, ti cifre, YQ. Hvis der intet kommer efter nogle dage, så spørg sælgeren, om pakken faktisk blev sendt.

**Sidder fast på `Shipment information received`.** Butikken har booket forsendelsen, men HuaHan har endnu ikke scannet pakken. Spørg butikken, hvornår den overdrog pakken.

**Sidder fast på `Import Customs clearance started`.** Tolden i dit land har pakken. Hvis du bliver bedt om at betale importafgifter, se [pakker tilbageholdt i tolden](guide:customs); hvis den bliver der længe, giv sælgeren besked.

**Intet efter `Has been given to local carrier`.** Den lokale transportør har pakken, og dens egen sporing kan være foran HuaHans. Find dens navn og nummer på HuaHans sporer eller på Peeks pakkekort, når Peek kender den transportør, eller spørg sælgeren, hvilken transportør der leverer.

**Ingen opdatering i dagevis.** Når en pakke stadig undervejs ikke har haft en ny scanning i fire dage, markerer Peek den med dagen for dens seneste scanning ("No tracking update since Mon 12 Oct") og bemærker, at pakker ofte er stille på lange flyvninger, i tolden eller over en weekend; efter tre uger uden nyt råder den til i stedet at spørge sælgeren. Se [hvorfor sporingen holder op med at opdatere](guide:tracking-not-updating) og [sporing af pakker fra Kina](guide:tracking-from-china).

**Leveret, men intet er kommet.** Tjek, hvor den blev lagt, og spørg naboer, derefter den lokale transportør og sælgeren. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Sælgeren bookede pakken hos HuaHan, så det er sælgeren eller markedspladsen, du skal bede om refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## HuaHan kontaktnummer og kundeservice

På sin hjemmeside ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) oplyser HuaHan en hotline i **Kina**, `400-015-6080`, uden offentliggjorte åbningstider, samt sit hovedkontor i Shenzhen; den opgiver ingen support-e-mail for modtagere. Sælgeren bookede pakken hos HuaHan og er den, du skal spørge om din ordre, samt markedspladsen hvis sælgeren ikke svarer. For selve leveringen spørger du den lokale transportør.

## Spor en HuaHan-pakke med Peek

[Peek](/) angiver straks HuaHan Logistics ud fra et HHW…YQ-nummer ("Detected carrier") og spørger HuaHans sporer med det fulde nummer alene: hverken konto, postnummer eller telefonnummer er nødvendigt. Har du et ordrenummer, så bed sælgeren om HHW…YQ-fragtbrevet. Hvis alt du har er den lokale transportørs nummer, så indsæt det i stedet: Peek følger mere end 4.500 transportører.

Peek viser status, hver scanning med dens sted og modtagerlandet fra HuaHans registrering. HuaHans sporer udskriver tider uden tidszone. Peek læser HuaHans egne scanninger efter uret på deres sted eller den etape, pakken var på: Beijing-tid i Kina. Den lokale transportørs scanninger efter `Has been given to local carrier` læses efter dit lands ur, når landet har én tidszone. Hvert tidspunkt vises i din enheds tidszone. HuaHan giver ingen forventet leveringsdato eller vægt, så Peek viser ingen af delene.

Når HuaHan navngiver en lokal transportør, som Peek kender, med et nummer i den transportørs format, angiver pakkekortet det (for eksempel "Delivery with USPS", eller "Announced to USPS, not received yet", mens den transportør kun har forhåndsmeldingen uden egen scanning) og opfører den transportørs nummer efter HuaHans. Peek spørger derefter også den transportør. Hvis HuaHan giver et postalt sporingsnummer (to bogstaver, ni cifre, to bogstaver) og ingen transportør, som Peek kender, spørger Peek modtagerlandets postvæsen; for et andet nummer den ene transportør, som formatet peger på. Så snart den transportør viser en scanning, der er mindst lige så ny som HuaHans nyeste, følger Peek pakken der og beholder HuaHans historik. Hvis HuaHan ikke giver noget nummer til den lokale transportør, bliver Peek hos HuaHans sporer, som fortsat videreformidler den transportørs scanninger.

Når HuaHans sporer ikke kan nås, spørger Peek i stedet sporingstjenester og viser den historik, de har, med deres ord.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 6.00 lokal tid på den dag pakken går ud til levering (hvert 5., når tjekket åbner en browser), så længe HuaHans egen sporer svarer; ellers hver time. Gennem sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Når en anden transportør overtager leveringen, følger Peek den transportørs eget tempo. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked om "Every scan", "Important steps" eller "Delivery only". "Important steps" dækker `Import Customs clearance started`, China Posts toldscanninger, som HuaHan videreformidler på kinesisk for en pakke sendt med post (såsom `送交出口海关` og `送交境外进口海关`), leveringsruten, et afhentningssted og leveringen, men ikke flyvninger eller HuaHans egne eksporttoldscanninger: eksporttoldbehandlingen på vej til lufthavnen, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, er et rutinetrin før flyvningen, og Peek viser det som "In transit". Peek kan ikke kontakte HuaHan eller sælgeren på dine vegne.

## Spørgsmål om HuaHan-sporing

### Hvad er HuaHan Logistics (华翰物流)?

En kinesisk transportør, også kaldet HuaHan Express eller 华翰速递, som sender pakker til udlandet. I de historikker, Peeks kode har, begynder scanningerne på dens center i Shenzhen, følger flyvningen og tolden og slutter med scanningerne fra den lokale transportør, der leverer i modtagerlandet.

### Hvor kan jeg spore en HuaHan-pakke?

I feltet ovenfor eller på HuaHans egen sporer på hh-exp.cn. Den sporer beder dig bestå et tjek først: at klikke i rækkefølge eller løse et simpelt regnestykke. Brug hele HHW…YQ-nummeret.

### Hvad betyder "Has been given to local carrier" på HuaHan-sporing?

Importtolden har lukket pakken igennem, og HuaHan har overdraget den til transportøren, der leverer i dit land. Den transportørs scanninger følger i HuaHans historik.

### Hvem leverer HuaHan-pakker i mit land?

En lokal transportør, som HuaHans sporer kan navngive med dens nummer til pakken. Peeks kode viser Sameday i én historik og DPD's depotscanninger, læser USPS-numre, rummer DHL's data og CTT Express' melding for sidste strækning på visse pakker, og læser Landmark Globals linjer for andre med bposts netværk som leverende efter overdragelsen: tjek HuaHans sporer eller spørg sælgeren.

### Hvem kontakter jeg om en manglende HuaHan-pakke?

Sælgeren, du bestilte fra: den bookede pakken hos HuaHan. HuaHans egen hotline ligger i Kina (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 told pr. varetype op til €150 siden 1. juli 2026, €2 EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 pr. varetype uanset værdi, hvad en varetype er
- [HuaHan Express: 联系我们 (kontakt, på kinesisk)](https://www.hh-exp.com/lxwm) – hovedkontor i Shenzhen og den officielle hotline 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, HHW-nummerform, sporeren og dens regnetjek, scanningsformuleringer, koder og deres trin, den lokale transportørs videresendte scanninger og dubletlinjer, Samedays formulering, DPD's depotscanninger, forsøg og afhentningssted, CTT Express' melding, China Posts og modtagerpostens scanninger på kinesisk på postlinjen og deres trin, Landmark Globals videresendte linjer, overdragelsen til bposts netværk og deres trin, den lokale transportørs navn og nummer med understregningssuffiks og USPS-stregkoder, ure, modtagerland, ingen leveringsdato eller vægt, overdragelsen
:::
