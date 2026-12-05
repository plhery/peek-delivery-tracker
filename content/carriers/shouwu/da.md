---
title: Shouwu sporing: SWECN…YQ-numre, statusser og levering
description: Spor en pakke fra Shouwu International (守务国际) fra Kina: hvordan SWECN…YQ-nummeret ser ud, hvad statusserne betyder, og hvem der leverer pakken.
slug: shouwu-spor-pakke
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, også SWE) er et logistikfirma i Shanghai, som sender pakker for webshops i Kina til Europa og USA, hvor en lokal post eller kurer leverer dem. Hvis en butik har sendt din ordre med Shouwu, starter nummeret med SWECN og slutter med YQ: indsæt det i feltet ovenfor eller i Shouwus sporing på [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Butikken giver dig nummeret sammen med din ordres forsendelsesoplysninger.

## Shouwu-sporingsnummer: hvordan det ser ud

Shouwus fragtbrevsnumre består af SWECN, tolv cifre og YQ, i alt 19 tegn. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, tolv cifre og YQ: et Shouwu-fragtbrevsnummer. |
| `SWECN48291057364YQ` | Kun elleve cifre: ikke Shouwus format. Tjek, om der mangler et ciffer. |
| `JSEAA4829105736YQ` | Slutter også på YQ, men begynder med JSE: et nummer fra [JS Express](carrier:js-express). |

Andre kinesiske speditører lader også deres fragtbrevsnumre slutte på YQ, med deres egne bogstaver foran og i Peeks katalog oftest ti cifre. SWECN og tolv cifre kendetegner Shouwu. Mellemrum, bindestreger og små bogstaver spiller ingen rolle i Peek.

**Hvor du finder det.** Hvis det ikke står i butikkens forsendelsesmail eller på din ordreside, så se [hvordan du finder dit sporingsnummer](guide:find-tracking-number).

**Du får måske kurerens nummer i stedet.** Shouwu lader sælgeren vælge, hvilket nummer der gives videre: Shouwus eget, som følger pakken hele vejen, eller nummeret hos den kurer, der leverer i dit land. En Shouwu-pakke kan derfor nå dig under et nummer fra [Royal Mail](carrier:royal-mail), Yodel eller [Evri](carrier:evri) i Storbritannien, eller et [USPS](carrier:usps)-nummer i USA. Indsæt det alligevel: Peek følger over 5.500 transportører.

**Et sporingslink.** Shouwus knap "Copy Link" giver et link til dens sporing med `?q=` og nummeret. Det åbner den pakke, og du kan indsætte hele linket i Peek. Shouwus sporing tager op til 40 numre på én gang, ét pr. linje.

## Shouwus sporingsstatusser forklaret

Shouwus sporing er på engelsk under en kinesisk overskrift. Den viser en status og destinationslandet for hver pakke og derefter tidspunkt og tekst for hver skanning, men ikke stedet.

| Shouwus status | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Not Found` | Shouwu har intet under det nummer endnu: "We seem can't identify the number." | "Waiting for Shouwu International" |
| `Preparing` | Shouwu forklarer det som en pakke afleveret på dets lager i Kina, eller under vejning og forsegling dér. Det kan vises før første skanning. | "Label created", derefter "Received by carrier" efter partnerens afhentning eller en lagerskanning |
| `In Transit` | Alt fra overdragelse til en transportør til told og turen i dit land. | "In transit", eller den nyeste skannings fase, som "At customs"; "Label created" så længe der kun findes ordredata og `Carrier received the shipment` |
| `Undelivered` | Et leveringsforsøg mislykkedes. | "Delivery attempted", eller "Ready for pickup" eller "Returned to sender" hvis den nyeste skanning siger det |
| `Delivered` | Leveret til modtageren. | "Delivered" |

Shouwu kalder sine statusser "auto-judged by the system" og "only for information reference use". Skanningerne fortæller mere:

| Shouwu siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Sælgeren har booket pakken. Shouwu har den ikke endnu. | "Label created" |
| `Carrier received the shipment` | Shouwu skriver dette to timer efter ordredata, dage før første lagerskanning: ingen har pakken endnu. | "Label created" |
| `Picked up by Shipping Partner` | Shouwus forsendelsespartner har hentet pakken hos sælgeren: første skanning efter ordredata. | "Received by carrier" |
| `Arrival processing center` | Shouwus lager i Kina har taget imod pakken. | "Received by carrier" |
| `Package processing completed` | Lageret er færdigt med pakken før flyet. | "Received by carrier" |
| `Shipment started the customs clearance process at origin` | Eksportfortoldning i Kina er begyndt, et rutinetrin før flyet. Tolden tilbageholder ikke pakken. | "In transit" |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Sendt fra omlastningslageret til lufthavnen, hvor Kinas eksportfortoldning er i gang: ikke dit lands told. | "In transit" |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kina har frigivet den til eksport; intet tilbageholdes. | "In transit" |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | I afgangslufthavnen efter eksportfortoldning, ved at blive lastet på et fly. | "In transit" |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | I lufthavnen i Shanghai og derefter fløjet ud af Kina. | "In transit" |
| `The ship has already set sail` | På en sølinje: skibet har forladt Kina efter eksportfortoldning og før det når havnen i udlandet. | "In transit" |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Landet i dit land. | "In transit" |
| `NOA received` | Agenten i dit land har fået flyselskabets ankomstmeddelelse; told følger derefter. | "In transit" |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Dit lands told fortolder pakken. | "At customs" |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Dit lands told har sluppet den igennem. | "In transit" |
| `Scheduled For Delivery` | Shouwus linje efter importfortoldning, dage før kurerens depot og rute: levering er planlagt, ikke i gang. | "In transit" |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Overdraget til kureren, der leverer i dit land, ikke leveret til dig ("deliverey" er Shouwus stavemåde). | "In transit" |
| `Your consignment has been picked up` | Kureren har hentet pakken på Shouwus depot i udlandet efter told: ikke afhentningen hos sælgeren (det er `Picked up by Shipping Partner` i starten) og ikke afhentning af dig. | "In transit" |
| `Picked up` | I USA har FedEx hentet pakken fra Shouwus depot efter importfortoldning (linjen angiver by og postnummer). Ikke afhentningen hos sælgeren (`Picked up by Shipping Partner`) og ikke afhentet af dig. | "In transit" |
| `Arrived at FedEx location`, `Departed FedEx location` | FedEx' egne skanninger på dets anlæg i USA, efter at det hentede pakken fra Shouwus depot. | "In transit" |
| `The shipment has been processed in the destination parcel center` | DHL har sorteret den på det pakkecenter, der betjener din adresse, før sin leveringsrute. | "In transit" |
| `Mis routed` | Kureren, der leverer i Tyskland, sendte pakken til det forkerte anlæg og sender den videre: en forsinkelse, ikke et stop. Leveringsruten kan stadig komme samme dag. | "In transit" |
| `Out for delivery` | På den lokale kurers leveringsrute. | "Out for delivery" |
| `Abnormal delivery` | Ruten kunne ikke levere. Kurerens årsag følger som sin egen skanning i vinkelparenteser, f.eks. `<Incorrect address.>`. | "Delivery attempted" |
| `The recipient is unknown` | DHL's rute i Tyskland fandt ingen sådan modtager på adressen; pakken går retur. | "Delivery attempted" |
| `Shipment will be returned to origin-Bad address` | DHL sender pakken tilbage, fordi den ikke kunne finde adressen: på vej retur, ikke hos afsenderen endnu. Spørg sælgeren. | "Needs attention" |
| `Delivered by post man`, `This parcel has been delivered` | Den lokale post eller kurer har leveret den. | "Delivered", så snart Shouwus status siger `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL har leveret den direkte fra pakkecentret til en erhvervsadresse. Hvis DHL havde sendt pakken tilbage, betyder samme linje, at returen har nået afsenderen. | "Delivered", eller "Returned to sender" efter en retur |

Når iMile leverer i Italien, videregiver Shouwus historik iMiles linjer med centret i 【】-parenteser (din kan nævne et andet center end Milan center eller ROM 10):

| Shouwu siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `【Milan center】Received.` | iMiles center har modtaget pakken. | "In transit" |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Sendt videre til iMiles udleveringsstation og derefter ankommet dér. | "In transit" |
| `【ROM 10】Shipment out for delivery.` | På iMiles leveringsrute. | "Out for delivery" |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Chaufføren fandt dig ikke hjemme, og pakken er tilbage på udleveringsstationen. | "Delivery attempted" |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Efter to mislykkede ruter sender stationen den tilbage til iMiles center. | "In transit" |
| `Back to Sender for reason: wrong recipient address or address related problem` | Efter mislykkede ruter sender iMile pakken tilbage, her på grund af adressen (en anden årsag kan følge efter kolonet): på vej tilbage, ikke hos afsenderen endnu. Spørg sælgeren. | "Needs attention" |
| `【Milan Transit Center】Order Closed.` | iMile lukker leveringsordren uden at levere; spørg sælgeren. | "Needs attention" |

**Når DPD leverer.** På en linje som [DPD](carrier:dpd-de) leverer, fortsætter Shouwus historik med DPD's formuleringer, hver afsluttet med punktum: `In transit.`, derefter `At parcel delivery centre.`, DPD's depot som leverer, før ruten og igen efter en misset rute ("In transit"), samt `Out for delivery.` ("Out for delivery"). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` er en rute, der mislykkedes over en forkert adresse: pakken går tilbage til DPD's depot, ikke til afsenderen ("Delivery attempted").

**Linjer på kinesisk.** Nogle pakker får også linjer, som Shouwu skriver på kinesisk, og som Peek viser som skrevet. `货物电子信息已经收到` (varernes elektroniske data modtaget) kommer med ordredata: "Label created". Derefter, alle "In transit": `申报过港中` efter en batchkode (partiet er anmeldt til vejen mod Hongkong), `已到港，安排航班中` (i afgangshavnen, venter på et fly), `预计23号的航班` (booket fly, her den 23.; med `二程` foran for anden strækning), `航班已飞` og `二程航班已飞` (flyet eller anden stræknings fly er lettet) og `已落地` (landet). `已落地，清关提货中` (landet, under klarering og afhentning fra flyselskabet) er "At customs"; `清关完成` (klareret) og `已交仓扫描` (skannet ind på den leverende kurers depot) er "In transit" igen.

**Tider der afviger med timer.** Shouwus system registrerer hver skannings lokale tid, som om det var Beijing-tid, også skanninger i udlandet, og dets sporing viser det i din tidszone. Derfor ser en skanning i Storbritannien eller USA ud til at ligge timer for tidligt, og flyveturen ser timer kortere ud. Gå efter rækkefølgen af rækkerne. Peek regner hver skannings ur ud fra dens sted eller fra den strækning pakken var på og viser dem i din enheds tidszone; på peektracker.com og i iPhone- og Android-apps slutter historikken med "Times are in your time zone:" og dens navn.

## Hvem leverer Shouwu-pakker

Shouwu siger, at det samarbejder direkte med USPS, Royal Mail, La Poste, DHL, DPD og Hermes. Dets linjesider på kinesisk nævner kurererne pr. land:

- **Storbritannien.** De britiske linjer dækker hele Storbritannien. Deres slutkurerer er Royal Mail, Yodel og Evri (stavet ERVI dér); linjen for varer med batterier går primært via Royal Mail.
- **USA.** De amerikanske linjer dækker hele landet, leveret primært af USPS; i historikker som Peek har læst leverer [FedEx](carrier:fedex) også dér.
- **Den Europæiske Union.** Shouwu har også linjer til Tyskland, leveret primært af [DHL](carrier:dhl), [Hermes](carrier:hermes-de) eller [DPD](carrier:dpd-de) alt efter linje, Frankrig (primært [Colissimo](carrier:la-poste)), Holland (primært DHL), Sverige (primært [Early Bird](carrier:early-bird)) og Italien (en økonomilinje på 10 til 12 arbejdsdage, leveret af UniUni og [Poste Italiane](carrier:poste-italiane); i historikker som Peek har læst leverer [iMile](carrier:imile) også dér med linjerne ovenfor). Også her kan sælgeren give kurerens nummer videre.
- **Irland, Canada og Australien.** Shouwu angiver ingen linje for dem og nævner ingen kurer. Spørg sælgeren, hvem der leverer.

Shouwus sporing giver hverken kurerens navn eller nummer ud over, hvad en skannings ordlyd eventuelt siger.

**Missede leveringer.** Forsøg, anmeldelser og afhentningssteder følger kurerens regler. Under `Undelivered` beder Shouwus sporing dig straks kontakte transportøren for ny levering eller afhente pakken inden transportørens frist, ellers "might be returned to the sender". Shouwus britiske og amerikanske linjevilkår på kinesisk siger, at en uleverbar pakke ikke sendes tilbage til Kina, men som standard destrueres. Reagér under alle omstændigheder hurtigt på en besked. Se [mislykket levering](guide:missed-delivery) og [uafhentede pakker](guide:uncollected-parcel).

## Shouwu-pakke når ikke frem eller sporing sidder fast

**`Not Found`.** Shouwu giver fire grunde: det har ikke modtaget pakken endnu, ikke skannet den endnu, nummeret er forkert, eller pakken blev sendt for så længe siden, at sporingen er væk. Ifølge Shouwu tager behandlingen normalt et par dage. Peek viser "Waiting for Shouwu International" og bliver ved med at tjekke. Hvis Shouwu stadig ikke kender nummeret to dage senere, og intet andet har svaret på det, viser Peek "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Tjek nummeret tegn for tegn; hvis intet kommer efter et par dage, spørg sælgeren.

**Sidder fast på `Preparing`, `Shipment information received` eller `Carrier received the shipment`.** Shouwu har ikke pakken endnu eller har ikke sendt den af sted fra lageret. Spørg sælgeren, hvornår den blev indleveret.

**Sidder fast i tolden.** Efter `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` eller `已落地，清关提货中` venter pakken på dit lands told. På EU-linjerne pålægges varer købt online uden for EU nu €3 i told pr. produkttype i pakker op til €150 (siden 1. juli 2026) samt EU's håndteringsgebyr på €2 pr. produkttype uanset værdi (siden 1. november 2026); Shouwus linjesider siger ikke, hvem der betaler dem. Hvis du bliver bedt om importafgifter, så se [pakker tilbageholdt i tolden](guide:customs).

**Intet efter `Delivery to local courier`.** Kureren har pakken, men Shouwus sporing giver ikke kurerens nummer. Bed sælgeren om kurerens nummer og indsæt det i Peek. Mere i [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) og [sporing af en pakke fra Kina](guide:tracking-from-china).

**Leveret, men intet kom.** Shouwus linjevilkår siger, at når kurerens side viser en levering, som aldrig kom frem, hjælper Shouwu med at undersøge sagen, men udbetaler intet. Spørg derfor kureren først og derefter sælgeren. I USA modtager USPS en Missing Mail-efterlysning fra afsender eller modtager fra 7 dage efter afsendelse. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller beskadiget.** Sælgeren er Shouwus kunde og skal ifølge Shouwus linjevilkår reklamere inden 30 dage efter, at Shouwu afsendte pakken. For en pakke uden leveringsskanning, efter at Shouwus lager har modtaget den, betaler Shouwu den angivne værdi plus fragtomkostningen, højst 200 yuan pr. forsendelse, og intet for transportskader. Bed derfor butikken eller markedspladsen om tilbagebetaling eller en ny pakke, og vent ikke. Se [bortkomne pakker](guide:lost-parcel).

## Shouwu kontaktnummer og kundeservice

Som læst den 30. oktober 2026 er Shouwus hjemmeside, www.sedel.com, på kinesisk og lavet til sælgere, der booker forsendelser. Den angiver mobilnumre til hovedkontoret i Shanghai og fem filialer, et QQ-chatlink og WeChat-koder. Der er ingen e-mailadresse, ingen kontaktformular, ingen kontakt på engelsk og intet til modtagere. Sporingen giver slet ingen kontakt.

For din ordre, spørg sælgeren: den bookede pakken hos Shouwu og indgiver reklamationer. For selve leveringen, spørg kureren i dit land.

## Spor en Shouwu-pakke med Peek

[Peek](/) genkender et Shouwu-nummer på dets form: SWECN, tolv cifre og YQ, som ingen anden transportør i kataloget bruger, og spørger Shouwus sporing med det. Ingen konto, postnummer eller telefonnummer er nødvendigt.

Peek tager pakkens fase fra Shouwus status som i tabellerne ovenfor og viser destinationslandet samt hver skanning med sted, som Shouwus side udelader. Et sted med et ciffer i, såsom et postnummer, udelades. Shouwu giver ingen leveringsvurdering, så Peek viser ingen forventet leveringsdato.

Uden en navngiven kurer viser Peek ingen linje "Delivery with" og overdrager ikke pakken til kureren, heller ikke når historikken videregiver iMiles linjer. Har du kurerens nummer, så tilføj det i Peek som en selvstændig pakke.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, og op til hvert 2. minut fra kl. 6 lokal tid den dag pakken går ud til levering, mens Shouwus egen sporing svarer; ellers hver time. Gennem sporingstjenester er det hver time, hver 3. time efter en stille dag og op til hvert 15. minut på leveringsdagen under samme betingelse. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Det kan give dig besked om hver skanning, kun vigtige trin (levering, afhentning, told, mislykkede forsøg og returer) eller "Delivery only". Det kan ikke kontakte Shouwu eller sælgeren for dig.

## Spørgsmål om Shouwu-sporing

### Hvad er Shouwu International (守务国际)?

Et logistikfirma i Shanghai, 上海守务国际物流有限公司, som sender pakker for grænseoverskridende webshops. Det oplyser, at det startede i 2018 som luftfragtspeditør og i 2019 skiftede til e-handelslinjer til Europa og USA.

### Hvor kan jeg spore en Shouwu-pakke?

I feltet ovenfor eller på Shouwus engelske sporing på admin.shshouwu.com. Brug hele SWECN…YQ-nummeret.

### Hvem leverer Shouwu-pakker i Storbritannien og USA?

En lokal post eller kurer: Shouwus linjesider nævner Royal Mail, Yodel og Evri i Storbritannien og primært USPS i USA. For Irland, Canada og Australien nævner det ingen, så spørg sælgeren.

### Hvor lang tid tager Shouwu om at levere?

Det afhænger af den linje, sælgeren valgte. Shouwus vejledende tider er 5 til 8 arbejdsdage på standardlinjen til Storbritannien, 10 til 12 på britisk økonomi, 6 til 8 på amerikansk standard og 8 til 12 på amerikansk økonomi. I EU er de 4 til 7 arbejdsdage til Tyskland og Frankrig, 4 til 8 til Holland og Sverige samt 10 til 12 til Italien.

### Hvem kontakter jeg om en bortkommet Shouwu-pakke?

Sælgeren du bestilte fra: den bookede pakken hos Shouwu og kan reklamere inden 30 dage efter afsendelse. Shouwu offentliggør ingen kontakt for modtagere.

:::sources
- [Shouwu International: 守务国际包裹追踪 (pakkesporing)](https://admin.shshouwu.com/track.html) – engelsk sporing, 40 numre, statusser og forklaringer, skanninger uden steder, "Copy Link", "Not Found"
- [Shouwu International: 首页 (forside)](http://www.sedel.com/) – kontaktliste, QQ-chat, firmanavn
- [Shouwu International: 关于我们 (om os)](http://www.sedel.com/about-us.html) – 2018 og 2019, direkte partnere
- [Shouwu International: 主营线路 (hovedlinjer)](http://www.sedel.com/main-route.html) – linjer pr. land
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, valg af nummer, 5 til 8 arbejdsdage, ingen retur til Kina, reklamationer
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 til 12 arbejdsdage
- [Shouwu International: 英国带电 (UK, batterier)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – primært Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – primært USPS, 6 til 8 arbejdsdage, ingen retur til Kina, reklamationer
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 til 12 arbejdsdage
- [Shouwu International: 德国标快 (Tyskland standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – primært DHL, valg af nummer, 4 til 7 arbejdsdage, reklamationer
- [Shouwu International: 德国经济 (Tyskland economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – primært Hermes, 4 til 7 arbejdsdage
- [Shouwu International: 德国带电 (Tyskland, batterier)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – primært DPD, 4 til 7 arbejdsdage
- [Shouwu International: 法国标快 (Frankrig standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – primært Colissimo, 4 til 7 arbejdsdage
- [Shouwu International: 荷兰标快 (Holland standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – primært DHL, 4 til 8 arbejdsdage
- [Shouwu International: 瑞典经济 (Sverige economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – primært EarlyBird, 4 til 8 arbejdsdage
- [Shouwu International: 意大利经济 (Italien economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni og Poste Italiane, valg af nummer, 10 til 12 arbejdsdage
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 told fra 1. juli 2026, €2 håndteringsgebyr fra 1. november 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – afsendere eller modtagere, fra 7 dage
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nummerform, sporing og link, statusser, skanningsformuleringer og faser (linjerne for eksport- og destinationsfortoldning, lufthavnslastning og overdragelse læst siden 9. november, partnerens afhentning hos sælgeren, FedEx' afhentning fra USA-depotet og skibets afgang fra Kina siden 14. november, FedEx' egne skanninger og DHL's levering til erhverv siden 15. november), iMiles linjer videregivet i Italien (også retur til afsender), DPD's linjer, ure, steder, hvad Peek viser
:::
