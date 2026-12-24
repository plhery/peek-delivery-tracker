---
title: 17FEIA-sporing: FEI…YQ-numre, statusser og levering
description: Spor en 17FEIA-pakke (一起飞) fra Kina: 17-tegns FEI…YQ-nummer, "Awaiting carrie scan" og toldstatusser, overdragelse til DPD/DHL/FedEx og support.
slug: 17feia-sporing
published: 2026-12-05
updated: 2026-12-25
---

Spor en pakke fra 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) fra Kina ved at indsætte dens 17-tegns `FEI…YQ`-nummer (`FEI`, to bogstaver som `SZ`, ti cifre og `YQ`) i feltet ovenfor eller på www.17feia.com. 17FEIA afsender pakker fra sine lagre i Shenzhen eller Shanghai, fortolder dem ved import og overdrager leveringen til en lokal partner — når registreringen nævner DPD Germany, DHL eller FedEx med et partnernummer, følger Peek overdragelsen automatisk.

## 17FEIA-sporingsnummer: hvordan det ser ud

Peek kender 17FEIA's numre som FEI, to bogstaver, ti cifre og YQ: 17 tegn i alt. Ved afgang fra Shenzhen er de to bogstaver efter FEI altid SZ. Alle eksempler nedenfor er opdigtede:

| Nummer | Hvad det er |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, to bogstaver, ti cifre og YQ: et 17FEIA-nummer. Peek angiver 17FEIA ud fra nummeret alene. |
| `FEISZ482910573YQ` | Kun ni cifre: ikke 17FEIA's form. Tjek om der mangler et ciffer. |
| `FEISZ4829105736AB` | To andre bogstaver end YQ til sidst. Peek angiver ikke 17FEIA ud fra nummeret alene, men spørger 17FEIA's sporing, om den har pakken. |
| `HHWKG4829105736YQ` | YQ, men HHW foran: et [HuaHan Logistics](carrier:huahan)-nummer. |

I Peek betyder små bogstaver, mellemrum og bindestreger ikke noget.

**Hvor du finder det.** I forsendelsesmailen, på din ordreside eller på din konto hos en videresender, hvis du brugte en. Se ellers [hvordan du finder dit sporingsnummer](guide:find-tracking-number). Senere kan 17FEIA's registrering også give Peek det leverende fragtfirmas eget nummer.

## Sporingsstatusser hos 17FEIA forklaret

17FEIA's registrering giver de fleste linjer en kort etiket på kinesisk og en tekstlinje, nyeste først. Peek viser den engelske tekst og læser trinnet fra etiketten. 17FEIA's egne linjer i den rækkefølge, en pakke normalt møder dem:

| 17FEIA siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Item information received.` | 17FEIA har pakkens oplysninger, ikke selve pakken. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | På vej til 17FEIA's lager, som ikke har den endnu. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA's lager i Shenzhen eller Shanghai har pakken. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Lageret venter på, at 17FEIA's kunde, der bestilte forsendelsen, bekræfter ordren. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Ordren er bekræftet. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Pakken har forladt lageret. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Pakken eksportdeklareres i Kina, et rutinetrin før flyet. Tolden tilbageholder den ikke, og det er ikke dit lands told. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Flyet er lettet fra Kina. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Et stop undervejs, derefter næste fly. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Landet der, hvor pakken fortoldes ved import. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | En toldspeditør bragte forsendelsen til sit lager for fortoldning. Ikke en levering til dig. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Importtolden kontrollerer den. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Efter flyet landede i fortoldningshavnen, inspicerer importtolden forsendelsen og har endnu ikke frigivet den. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Importtolden har ladet den passere. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Afleveret på det leverende fragtfirmas depot. Derefter følger det firmas første scanning ("carrie" er sporingens stavning). | "In transit" |

**To linjer, der ikke rykker noget.** `Estimated departure date:` efterfulgt af en dato er en plan skrevet før flyet, ikke en scanning: Peek udelader den. `Flight delayed.` (`航班延误`) betyder, at flyet er forsinket: Peek beholder statussen fra linjen før.

**Statuslinjen.** 17FEIA's sporingsside viser også en statuslinje fra 仓库收货 (lagermodtagelse) over 飞机起飞 (flyet lettede) og 飞机落地 (flyet landede) til 成功签收 (kvitteret). Peek kopierer ikke statuslinjen, men viser en linje mærket 成功签收 som "Delivered".

**Det leverende fragtfirmas linjer.** Efter overdragelsen kan 17FEIA's sporing videregive det leverende fragtfirmas scanninger, mærket 运输途中 (undervejs), med det firmas ordlyd og sted, såsom DHL's `The international shipment has been processed in the export parcel center`. Peek læser dem ud fra ordlyden: en modtagelse forbliver "In transit", mens ude til levering eller leveret flytter statussen videre.

**Hvorfor tiderne ser ud til at være i uorden.** Lagertrinnene i Kina står i Beijing-tid (UTC+8), 8 timer foran London og 13 foran New York om vinteren. Det leverende fragtfirmas scanninger står i lokal tid. Fly- og toldlinjerne nævner intet sted, og den tidszone, 17FEIA giver dem, er ikke altid deres egen. Gå efter rækkefølgen af linjerne.

## Hvem der leverer pakker fra 17FEIA

Efter importtolden overdrager 17FEIA pakken til et fragtfirma, der bringer den videre til dig. På [17feia.com](https://www.17feia.com/) reklamerer 17FEIA med levering på ned til 7 dage i Europa, 6 dage i Storbritannien og 12 dage i USA.

**Hvad Peeks kode viser.** Peek kender tre navne, som 17FEIA giver sine partnere: DPD-DE for [DPD Germany](carrier:dpd-de), DE-DHL for [DHL](carrier:dhl) i Tyskland og FEDEX-GROUND for [FedEx](carrier:fedex). Den læser fem destinationer i 17FEIA's registrering: Tyskland, Frankrig, Nederlandene, Polen og USA. En historik i Peeks kode viser, at DHL i Tyskland modtager en pakke på vej til Frankrig for at overdrage den til det firma, der leverer der.

**Mislykket levering.** Forsøg og afhentning følger det leverende fragtfirmas regler: spørg det med dets eget nummer. Se [mislykket levering](guide:missed-delivery).

**Told i EU.** Varer købt online uden for EU bærer en toldafgift på 3 euro pr. varelinje på pakker til en værdi op til 150 euro siden 1. juli 2026 samt et EU-håndteringsgebyr på 2 euro pr. varelinje, uanset værdi, siden 1. november 2026. En varelinje er de varer, der deler toldtarifering, beskrivelse og, hvor det kræves, oprindelse. Peek kunne ikke tjekke, hvordan disse opkræves på en 17FEIA-pakke: spørg sælgeren eller din videresender, om din pris omfattede dem. Andre steder afhænger det, du skylder, af dit land. Mens importtolden inspicerer forsendelsen og ikke har frigivet den, står der `Customs inspection in Progress, Release Pending.` i 17FEIA's registrering. Se [pakker tilbageholdt i tolden](guide:customs), og før du betaler efter en sms eller mail, [falske sms'er om levering](guide:delivery-scam-texts).

## 17FEIA-pakke opdaterer ikke, er bortkommet eller returneret

17FEIA arbejder for den, der bestilte forsendelsen: sælgeren eller den videresender, du brugte. Ved en forsinket, bortkommet, beskadiget eller returneret pakke skal du kontakte dem først.

**Nummeret ikke fundet.** For et nummer, den ikke kender, viser 17FEIA's sporing ingen fremgang. Pakken viser "Waiting for 17FEIA", og Peek bliver ved med at tjekke. Hvis 17FEIA stadig ikke kender nummeret to dage senere, og intet andet har svaret på det heller, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. Tjek nummeret mod forsendelsesbeskeden: FEI, to bogstaver, ti cifre, YQ.

**Sidder fast på `The order has information pending customer confirmation.`** Hvis du brugte en videresender, tjek din konto eller dine beskeder der. Spørg ellers sælgeren.

**Stille efter flyet.** Efter `Flight has departed.` kan der gå dage uden noget nyt. Efter fire dage uden en ny linje markerer Peek pakken med dagen for den linje ("No tracking update since Mon 12 Oct"). Se [hvorfor sporing stopper med at opdatere](guide:tracking-not-updating) og [sporing af pakker fra Kina](guide:tracking-from-china).

**Leveret, men intet kom.** Tjek omkring din bolig og spørg naboer, derefter det leverende fragtfirma og sælgeren. Se [leveret men ikke modtaget](guide:delivered-not-received).

**Bortkommet eller returneret.** Bed sælgeren eller videresenderen om refundering eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) og [returneret til afsender](guide:returned-to-sender).

## Kontakt og kundeservice hos 17FEIA

På [17feia.com](https://www.17feia.com/) oplyser 17FEIA (pr. 23. december 2026) telefon `400-880-9976`, et kinesisk servicenummer, e-mail `info@17feia.com` og kontoradressen i Shanghai: `上海市闵行区中春路7001号明谷科技园G栋7层`. Om din ordre skal du spørge sælgeren eller videresenderen, der bestilte forsendelsen: de er 17FEIA's kunder. Om selve leveringen skal du spørge det leverende fragtfirma.

## Spor en 17FEIA-pakke med Peek

[Peek](/) angiver 17FEIA med det samme ud fra et FEI…YQ-nummer ("Detected carrier"): intet andet fragtfirma, Peek følger, bruger denne form. Et link til 17FEIA's sporingsside med nummeret efter `orderNumber=` virker også. Intet postnummer eller konto er nødvendigt.

For ethvert andet nummer, såsom det leverende fragtfirmas, indsæt det alligevel: Peek følger mere end 5.500 fragtfirmaer. Når formen passer til flere fragtfirmaer, men ingen med sikkerhed, viser Peek "Checking tracking services…", mens den spørger rundt; når den ikke passer til nogen, slår Peek det op, når du tilføjer pakken. For selv at vælge fragtfirma skal du trykke på "Change" og søge efter 17FEIA, Feia eller 一起飞, eller bruge "Change carrier" på en pakke, du allerede har tilføjet. Peek spørger kun 17FEIA om numre bestående af FEI, to bogstaver, ti cifre og to bogstaver: for et andet nummer siger linjen, at 17FEIA "doesn’t issue numbers like this one".

Peek viser statussen, hver linje på 17FEIA's engelsk med dens sted, hvor det angives, samt modtagerlandet. Den læser lagertrinnene i Beijing-tid og det leverende fragtfirmas scanninger i lokal tid for deres sted, og viser tider i din enheds tidszone. Fly- og toldlinjerne nævner intet sted, så Peek bruger uret fra linjerne omkring dem: Beijing-tid indtil en linje siger, at flyet ankom, derefter det leverende fragtfirmas ur, hvis 17FEIA videregiver dets scanninger, ellers dit lands ur. Disse tider kan være et par timer skæve. Peek udelader statuslinjen, afsendelseslandet, postnumre og vægten. 17FEIA giver ingen forventet leveringsdato, tjenestenavn, afsender- eller modtageroplysninger eller leveringsbevis.

Når 17FEIA nævner DPD Germany, DHL eller FedEx med et nummer i det firmas form, angiver pakkekortet det ("Delivery with DPD Germany", for eksempel) og viser det nummer efter 17FEIA's. Mens det firma kun har forhåndsmeldingen om pakken uden egen scanning, siger kortet i stedet "Announced to …, not received yet". Så snart det firma viser en scanning, der er mindst lige så ny som 17FEIA's nyeste, følger Peek pakken der og bevarer 17FEIA's historik. Når 17FEIA's sporing ikke kan nås, spørger Peek sporingstjenester i stedet og viser deres historik med deres ord.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut og op til hvert 2. minut fra kl. 06.00 lokal tid den dag, pakken går ud til levering, så længe 17FEIA's egen sporing svarer (kun via sporingstjenester hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag); ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt ved "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked ved "Every scan", "Important steps" eller "Delivery only"; "Important steps" omfatter told i fortoldningshavnen, ikke eksportdeklarationen i Kina. Peek kan ikke kontakte 17FEIA, sælgeren eller din videresender for dig.

## Spørgsmål om 17FEIA-sporing

### Hvad er 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) er et kinesisk grænseoverskridende logistikfirma, der modtager pakker på sine lagre i Shenzhen eller Shanghai, sender dem til udlandet med fly eller lastbil og overdrager dem til et lokalt fragtfirma efter importtolden. Dets fragtbreve har 17 tegn: `FEI`, to bogstaver, ti cifre og `YQ`.

### Hvor kan jeg spore et FEI…YQ-nummer?

Indsæt hele det 17-tegns `FEI…YQ`-nummer (eller et `17feia.com`-link med `orderNumber=`) i feltet ovenfor i Peek, som genkender 17FEIA med det samme, eller slå det op direkte på www.17feia.com.

### Hvad betyder "Arrived at delivery hub，Awaiting carrie scan." i 17FEIA-sporing?

Importtolden er afsluttet, og 17FEIA har afleveret pakken på det lokale leveringsfirmas depot ("carrie" er 17FEIA's stavning), hvor den venter på det firmas første scanning. Så snart det lokale fragtfirma scanner den, kan dets sporing opdatere før 17FEIA's.

### Hvem leverer 17FEIA-pakker efter tolden?

Det lokale fragtfirma, som 17FEIA overdrager pakken til efter importfortoldning. Peeks kode genkender overdragelser til DPD Germany (`DPD-DE`), DHL i Tyskland (`DE-DHL`) og FedEx (`FEDEX-GROUND`), når 17FEIA's registrering omfatter det firma og nummer; spørg ellers sælgeren eller videresenderen.

### Hvem kontakter jeg, hvis min 17FEIA-pakke sidder fast eller mangler?

Kontakt sælgeren eller videresenderen, der bestilte forsendelsen: de er 17FEIA's kunde (på hjemmesiden står telefon `400-880-9976` og e-mail `info@17feia.com`). Så snart et lokalt fragtfirma har scannet pakken, skal du kontakte det firma om leveringen.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 euro i toldafgift pr. varelinje op til 150 euro siden 1. juli 2026, 2 euro i EU-håndteringsgebyr siden 1. november 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 euro pr. varelinje uanset værdi, hvad en varelinje er
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, nummerform og afgange fra Shenzhen, sporing og link, etiketter, linjer og trin (herunder toldinspektionen), statuslinje, lagre, ure, partnere, destinationer, hvad Peek læser, overdragelsen
:::
