---
title: Xinghe Freight sporing: GZXH…YQ-numre og statuser
description: Spor en Xinghe Freight (星和货运) GZXH…YQ-pakke fra Guangzhou: hvorfor den bruger GZYL's sporing, hvad forudplanlagte "Delivered"-trin betyder, EU-gebyrer og kontakt.
slug: xinghe-freight-sporing
published: 2026-11-29
updated: 2026-11-29
---

Spor en pakke fra Xinghe Freight (星和货运, 广州星和货运代理有限公司, grundlagt i Guangzhou i 2014) ved at indsætte dens 16-tegns `GZXH` + 10 cifre + `YQ`-nummer i feltet ovenfor. Xinghe Freights hjemmeside sender sporingsforespørgsler videre til GZYL's ukrypterede HTTP-sporing, hvor trin — herunder `Delivered` — kan være planlagt på forhånd i stedet for scannet; Peek læser den sporing for dig, skiller forudsagte trin fra rigtige scanninger og falder tilbage på sporingstjenester, når det er nødvendigt.

## Xinghe Freight sporingsnummer: hvordan det ser ud

De numre, Peek kender som Xinghe Freights, er GZXH, ti cifre og YQ, i alt 16 tegn. Med opdigtede cifre:

| Nummer | Hvad det er |
| --- | --- |
| `GZXH4829105736YQ` | GZXH, ti cifre og YQ: Xinghe Freights format. Peek navngiver Xinghe Freight med det samme. |
| `GZXH4829105736Y` | Det samme uden det sidste Q, som det ofte skrives: Peek navngiver Xinghe Freight og spørger med Q'et sat tilbage. |
| `GZXH482910573YQ` | Kun ni cifre: ikke Xinghes format. Peek navngiver stadig Xinghe Freight og siger ved første tjek, at fragtfirmaet ikke udsteder numre som dette: tjek, om et ciffer mangler. |
| `YL4829105736YQ` | YL, ti cifre og YQ: formatet på [GZYL](carrier:gzyl)s fragtbreve. Samme sporing, en anden speditør. |
| `JXCAA4829105736YQ` | Ender også på YQ ligesom mange kinesiske speditørers numre, men starter med JXC: et [Juxi Express](carrier:juxi-express)-nummer. |

Mellemrum, bindestreger og små bogstaver spiller ingen rolle, når du indsætter nummeret i Peek.

**Hvor du finder det.** Sælgeren booker pakken hos Xinghe og giver nummeret videre. Hvis du ikke kan finde det, se [hvordan du finder dit sporingsnummer](guide:find-tracking-number) (på engelsk).

## Xinghe Freight sporingsstatuser forklaret

Xinghes sporing kører på GZYL's sporing, så dens trin kommer med GZYL's ordlyd: på engelsk, inklusive stavefejl. Peek læser dem med GZYL's liste over trin. I den rækkefølge en pakke får dem:

| Sporingen siger | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Order information received` | Sælgeren har sendt ordrens oplysninger. Ingen har pakken endnu. | "Label created" |
| `Arrive at the cross border receiving point` | Speditøren har pakken: første scanning i dens hænder. | "Received by carrier" |
| `Goods leave the operation center` | Pakken har forladt driftscentret. | "In transit" |
| `Arrive at the international airport` | I lufthavnen og venter på sit fly. | "In transit" |
| `Departing from the airport` | Flyet er lettet. | "In transit" |
| `Item arrives at destination airport` | Landet i dit land. | "In transit" |
| `local carrier Agent Import customs clearance` | En agent i dit land toldbehandler pakken ved import. | "At customs" |
| `The import customs keep it for inspection` | Dit lands toldvæsen undersøger pakken. | "At customs" |
| `Customs clearance completed` | Gennem tolden og videre på vej. | "In transit" |
| `Internationaliy Package received at processing center` | Et behandlingscenter i dit land har modtaget den fortoldede pakke. Det er ikke en ny afhentning. | "In transit" |
| `Leave the email processing center` | Pakken har forladt det behandlingscenter. | "In transit" |
| `Arrival sorting, distribution center` | På et distributionscenter i dit land med bynavnet efter ordene. | "In transit" |
| `Leaving the sorting center` | Forlader et sorteringscenter med bynavnet. | "In transit" |
| `Package is on the way` | På vej videre i dit land med en by. Det siger ikke, at pakken er ude til levering. | "In transit" |
| `Delivered` | Leveringen med bynavnet. Det kan være en plan, ikke en scanning: se nedenfor. | "Delivered" med en note, medmindre Peek holder den tilbage (nedenfor) |

**Gennem Hongkong.** En pakke kan også vise `香港处理中心已收寄【Hong Kong】`: en postindlevering på behandlingscentret i Hongkong, som sporingen videresender på kinesisk med byen i parentes. Peek viser linjen som skrevet, under "Received by carrier".

**En linje på kinesisk.** For en ordre uden scanninger endnu kan sporingssiden vise `货物电子信息已经收到`, som betyder, at de elektroniske vareoplysninger er modtaget. Platformen skriver selv denne linje. Sælgeren har oprettet ordren, men ingen har scannet pakken. Peek viser linjen på kinesisk, under "Label created".

**Tidspunkter.** Peek læser hvert tidspunkt i sporingen som Beijing-tid, inklusive trin i dit land, og viser det i din enheds tidszone. Om vinteren er et trin kl. 20:00 i Beijing kl. 13:00 i Paris eller Berlin, kl. 12:00 i London og kl. 7:00 i New York.

**Trin skrevet på forhånd.** På denne sporingsplatform kan speditører skrive hele pakkens tidslinje på forhånd, fra afhentning til det sidste trin i dit land, og sporingen viser hvert trin, når tidspunktet kommer. Sådan et trin er en plan, ikke en scanning. På GZYL's sporing slutter planen så med et `Delivered`, som platformen tilføjer i en aftenkørsel på den dag, den viser: dateret dagen efter planens sidste trin, i kontortiden i Beijing, uanset hvilket land du bor i. Peek holder disse trin tilbage (se nedenfor), men en sporingstjenestes kopi kan stadig vise dem, så et `Delivered` dér beviser ikke, at din pakke er ankommet.

## Hvem leverer Xinghe Freight-pakker

Peek ved ikke, hvem der leverer Xinghe-pakker i dit land. Sporingens trin dér nævner intet firma, og det gør Xinghes hjemmeside heller ikke. Det eneste leveringsfirma, Peek kan give en Xinghe-pakke videre til, er [Swiss Post](carrier:swiss-post) i Schweiz og Liechtenstein, når Xinghes registrering nævner det.

Xinghes egen hjemmeside siger intet om pakker til netkunder: ingen leveringstider, leveringsforsøg eller udleveringssteder. Det er leveringsfirmaets regler. Spørg sælgeren, hvilket firma der leverer din ordre, og bed om dets sporingsnummer.

**Toldgebyrer i EU.** Siden 1. juli 2026 betaler varer købt online uden for EU i pakker til en værdi op til 150 € en told på 3 € pr. varetype. Siden 1. november 2026 skal der desuden betales et EU-håndteringsgebyr på 2 € pr. varetype uanset værdien. En varepost betyder her de varer i en pakke, der deler samme toldtarifering og beskrivelse samt oprindelse, hvor den skal angives, uanset antal. For hvad du betaler, og hvordan, i Storbritannien, Irland, USA, Canada og Australien, se [pakker tilbageholdt i tolden](guide:customs) (på engelsk).

## Xinghe Freight-pakke udebliver eller sporingen står stille

**Kun `Order information received` eller `货物电子信息已经收到`.** Sælgeren har oprettet ordren, men ingen har scannet pakken. Hvis der ikke kommer mere efter nogle dage, spørg sælgeren, om den virkelig er sendt.

**"Waiting for Xinghe Freight".** Peek har endnu intet trin for dit nummer: GZYL's sporing kender det ikke eller rummer kun en forudskrevet plan over trin, som kan ende med `Delivered`, og de sporingstjenester, Peek spørger, har heller intet. Peek bliver ved med at tjekke. For et nummer, den ikke kender, viser GZYL's sporing ét resultat med nummeret som reference og hvert andet felt tomt. Peek opfatter det svar som ikke fundet: den viser "Waiting for Xinghe Freight", og to dage senere "Check the tracking number". En forudskrevet plan tæller som, at Xinghe har ordren, så den bliver ved med at vise "Waiting for Xinghe Freight" uden opfordring til at tjekke nummeret. Sammenlign nummeret med sælgerens besked.

**Fast i tolden.** Hvis du bliver bedt om at betale importafgifter, se [pakker tilbageholdt i tolden](guide:customs) (på engelsk). Hvis pakken bliver der i flere dage, giv sælgeren besked.

**Sporingen eller en sporingstjeneste viser mere end Peek.** De ekstra trin, inklusive `Delivered`, kan være en plan, som Peek holder tilbage, ikke scanninger. Ret dig efter butikkens forventede leveringstid, og spørg sælgeren, når den er overskredet. Mere i [hvorfor sporingen stopper med at opdatere](guide:tracking-not-updating) (på engelsk) og [sporing af pakker fra Kina](guide:tracking-from-china) (på engelsk).

**`Delivered`, men intet kom.** Trinnet kan være del af en tidslinje skrevet på forhånd. Medmindre Swiss Post leverer pakken, siger Peek det under "Delivered": "Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight." Fortæl sælgeren, at pakken ikke er ankommet, og spørg, hvilket firma der leverer den, og om dets nummer. Mere i [leveret, men ikke modtaget](guide:delivered-not-received) (på engelsk).

**Bortkommet eller returneret.** Sælgeren bookede pakken hos Xinghe, så bed sælgeren eller markedspladsen om refusion eller en ny pakke. Se [bortkomne pakker](guide:lost-parcel) (på engelsk) og [returneret til afsender](guide:returned-to-sender) (på engelsk).

## Xinghe Freight kontaktnummer og kundeservice

Som læst den 6. november 2026 angiver Xinghes hjemmeside xinghe-express.cn, der kun findes på kinesisk:

- **Hotline**: 19924483103, som ifølge siden er åben 24 timer i døgnet hver dag (+86 199 2448 3103 fra udlandet).
- **E-mail**: 3975605292@qq.com, til erhvervshenvendelser og pristilbud.
- **Adresse**: Guangzhou, Guangdong-provinsen, uden gadenavn. For den fulde adresse beder siden besøgende om at tage kontakt først.

Siden har intet til modtagere i udlandet: dens kontaktformular åbner kun en e-mail til den adresse. Xinghes kunde er sælgeren, så spørg sælgeren om din ordre først, og markedspladsen hvis sælgeren ikke svarer.

## Spor en Xinghe Freight-pakke med Peek

[Peek](/) navngiver Xinghe Freight med det samme ved et GZXH…YQ-nummer med "Detected carrier". Hvis sælgeren gav dig et nummer i en anden form, indsæt det alligevel: Peek følger over 5.500 fragtfirmaer. For manuelt at lægge et nummer under Xinghe, tryk "Change" og søg efter Xinghe Freight (indtastning af 星和货运 finder det også), eller brug "Change carrier" på en pakke, du allerede har tilføjet.

Peek spørger GZYL's sporing, ligesom Xinghes eget sporingsfelt gør. Den viser status, hvert trin med dets sted og destinationslandet, når registreringen angiver det. Tidspunkter læses efter Beijing-tid og vises i din enheds tidszone. Peek udelader navne, adresse, postnumre, vægt, betalingsoplysninger, underskrift og leveringsbevis, som registreringen kan rumme, og viser ingen forventet leveringsdato: sporingen angiver ingen.

Når sporingen ikke kender dit nummer, spørger Peek i stedet sporingstjenester og viser deres kopi af trinene, hvilket kan være alt, hvad Peek har for et Xinghe-nummer. Mens ingen af dem har et trin for det, viser pakken "Waiting for Xinghe Freight", og to dage senere "Check the tracking number".

Peek holder ethvert trin tilbage, der er skrevet mere end 12 timer før det tidspunkt, det viser, ethvert trin skrevet i samme sekund som et trin skrevet mere end en halv time før sit tidspunkt (undtagen ordrens registrering), samt ethvert trin dateret efter det øjeblik, Peek tjekker, i Beijing-tid. På en registrering med forudskrevne trin holder den også `Delivered` tilbage, selv hvis det er skrevet samme dag. Den retter sig efter de trin, den beholder, ikke efter registreringens samlede status, og sætter sporingstjenesters kopier af de tilbageholdte forudskrevne trin til side, inklusive `Delivered`, også når den beholder andre trin. Når sporingen derimod ikke har nogen registrering af dit nummer eller ikke kan nås, kan Peek ikke skelne et planlagt trin i en sporingstjenestes kopi fra en scanning. Når Peek holder forudskrevne trin tilbage, åbner sporingshistorikken med én linje, indtil pakken er leveret eller returneret: "Xinghe Freight’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." "Show them" bagefter viser disse trin nedtonet, nyeste øverst, hvert med den dag sporingen gav det ("Predicted for Mon 12 Oct", mens dagen ligger forude, og "Written in advance for Mon 12 Oct", når den er passeret). Er et af dem en levering, hvis tid er kommet, og siger ingen scanning, at pakken er leveret eller returneret, tilføjer Peek under status: "Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight." Et sådant trin tæller aldrig som en scanning: det ændrer ingen status og sender ingen besked.

Bortset fra Swiss Post følger Peek ikke en Xinghe-pakke videre til firmaet, der leverer den: hvis sælgeren giver dig det firmas nummer, tilføj det som en pakke for sig. Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut; ellers, og når pakken er blevet stille, hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give dig besked ved hver scanning, kun vigtige trin eller kun levering: "Important steps" dækker de to toldtrin og `Delivered`, ikke flyvninger eller sortering. Peek kan ikke kontakte Xinghe Freight, GZYL eller sælgeren for dig.

## Spørgsmål om Xinghe Freight sporing

### Hvad er Xinghe Freight (星和货运)?

广州星和货运代理有限公司 (Guangzhou Xinghe Freight Forwarding), en logistikspeditør i Guangzhou grundlagt i 2014, der håndterer sø-, luft- og landfragt, skibsagentur og toldpapirer. Dens pakkenumre har 16 tegn: `GZXH`, ti cifre og `YQ`.

### Hvorfor viser min Xinghe Freight-pakke GZYL's sporing?

Xinghes sporingsfelt sender forespørgsler direkte videre til GZYL's sporing, så ordlyden i trinnene svarer til GZYL's; Peek beholder pakken under Xinghe Freight og læser den sporing for dig.

### Hvem leverer Xinghe Freight-pakker i mit land?

Hverken Xinghes side eller sporingen nævner den lokale leveringspartner (Peek kan kun give den videre til Swiss Post i Schweiz og Liechtenstein, når Xinghes registrering nævner det). Spørg sælgeren, hvilket lokalt fragtfirma der leverer din pakke, og bed om dets sporingsnummer.

### Hvorfor viser Peek ingen sporing (eller færre trin) for mit GZXH-nummer?

Enten har sporingen ingen registrering endnu, eller også indeholder den trin skrevet på forhånd — inklusive et planlagt `Delivered` — som Peek holder tilbage bag "Show them" i stedet for at tælle dem som scanninger. Sammenlign nummeret med sælgerens e-mail, og spørg sælgeren, hvis intet opdaterer efter nogle dage.

### Hvordan kontakter jeg Xinghe Freight?

Spørg sælgeren eller markedspladsen først, da sælgeren bookede forsendelsen. Xinghes kinesiske side (`xinghe-express.cn`) oplyser døgnåben hotline 19924483103 (+86 199 2448 3103 fra udlandet) og erhvervs-e-mail 3975605292@qq.com uden en særlig kanal for modtagere i udlandet.

:::sources
- [Xinghe Freight: 广州星和货运代理有限公司 (forside)](http://xinghe-express.cn/) – firmanavn, speditionstjenester, sporingsfelt der åbner GZYL's sporing, hotline og e-mail
- [Xinghe Freight: 关于我们 (om os)](http://xinghe-express.cn/about.html) – grundlagt i 2014, sø-, luft- og landfragt, skibsagentur, toldangivelse
- [Xinghe Freight: 产品服务 (tjenester)](http://xinghe-express.cn/services.html) – udbudte tjenester, intet om pakker til netkunder
- [Xinghe Freight: 联系我们 (kontakt)](http://xinghe-express.cn/contact.html) – døgnåben hotline, e-mail til erhvervshenvendelser og tilbud, adresse kun angivet som Guangzhou, tag kontakt før besøg, kontaktformular der åbner en e-mail
- [Europa-Kommissionen: EU's toldreform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € told pr. varetype for pakker op til 150 € siden 1. juli 2026, 2 € EU-håndteringsgebyr siden 1. november 2026
- [Europa-Kommissionen: Vejledning om 3 € told og EU-håndteringsgebyr (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – håndteringsgebyr pr. varepost uanset værdi, hvad en varepost er
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – navne, GZXH…YQ-nummerformat, Xinghe læst via GZYL's sporing, trinordlyd og faser, Hongkong-modtagelse, kinesisk linje, Beijing-tid, forudskrevne tidslinjer, sporingstjenester som reserve, sporingens svar ved ukendt nummer, Swiss Post-overdragelse, hvad Peek viser, holder tilbage og udelader
:::
