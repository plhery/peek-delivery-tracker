---
title: 4PX sporing: numre, statuser og hvem du kontakter
description: Spor en 4PX-pakke fra Kina: hvordan et 4PX-nummer ser ut, hva hver status betyr, hvem som leverer siste strekning og hvem du spør når sporing stopper.
slug: 4px-sporing
published: 2026-12-02
updated: 2026-12-25
---

4PX (递四方速递, 4PX Express Co., Ltd.) er et grenseoverskridende logistikkselskap med base i Shenzhen, Kina, som sender pakker til utlandet for nettbutikker og overlater dem til en transportør i landet ditt for den siste strekningen. Spor nummeret på 4PX' egen side, [track.4px.com](https://track.4px.com/), eller i feltet ovenfor. Nummeret kommer fra butikken eller markedsplassen du handlet hos, i fraktopplysningene for bestillingen din.

## 4PX sporingsnummer: hvordan det ser ut

4PX offentliggjør ikke noe eksempelnummer; siden tar 5 til 50 bokstaver og sifre. Vanlige former, med oppdiktede sifre:

| Nummer | Hvem sitt det er |
| --- | --- |
| `4PX1234567890128CN` | 4PX, deretter 13 sifre og CN: 4PX' eget nummer. |
| `LP1234567890123CN` | LP, 13 sifre og CN: sannsynligvis 4PX. |
| `LP12345678901234` | LP og 14 sifre, uten CN: [Cainiao](carrier:cainiao), AliExpress' logistikkreferanse. |
| `RR000000005GB` | Et [postalt sporingsnummer](guide:tracking-number-formats) som slutter på en landskode: postvesenet i det landet, her Royal Mail. |
| `YT1234567890123456` | Ikke 4PX, men [YunExpress](carrier:yunexpress). |

Peek godtar også små bokstaver og mellomrom. Resultatsiden til 4PX kan vise to numre: «4PX Order No.» og et «Tracking No.», som tilhører transportøren som leverer i landet ditt. Butikken kan gi deg det lokale nummeret i stedet for 4PX' eget; siden til 4PX svarer også på noen av dem.

## Forklaring av 4PX sporingsstatuser

Skanningslinjene til 4PX er vanligvis på engelsk, og siden kan oversette dem til forenklet kinesisk eller vise originalteksten. Linjene folk vanligvis ser, i den rekkefølgen en pakke møter dem:

| 4PX skriver | Hva det betyr for deg |
| --- | --- |
| `Parcel information received` | Selgeren har opprettet forsendelsen. 4PX har ikke pakken ennå. |
| `4px received shipment.` | 4PX har mottatt pakken på lageret sitt. |
| `Shipment arrived at facility and measured.` | Målt på et 4PX-anlegg. |
| `Hand over to airline.` | Overlevert til flyselskapet for flyvningen til utlandet. |
| `Arrival to the destination airport` | Har landet i landet ditt. |
| `Customs clearance agent received the shipment in destnation country.` | Hos tollen i landet ditt (skrivefeilen er 4PX' egen). |
| `Released from customs: customs cleared.` | Fortollingen er ferdig; pakken sendes videre. |
| `In transit, it's progressing through post network` | Den lokale transportøren har pakken. |
| `Out for delivery` | Hos sjåføren, på vei til deg. |
| `Delivery attempt unsuccessful` | Sjåføren fikk ikke levert den. |
| `Delivered, in/at mailbox` | Levert i eller ved postkassen din. |

`Shipping information received`, `Waybill generated`, `Shipping label created` og `Advance notice - package information received.` betyr det samme som første rad. `Shipping label created, usps awaiting item` betyr at en USPS-etikett finnes, men at USPS ikke har skannet pakken ennå; slutten «usps awaiting item» kan også stå etter senere linjer.

I tillegg til skanningene plasserer 4PX hver pakke under én samlemerkelapp. `receive forecast` er forhåndsmeldingen: 4PX har bestillingen, men ikke pakken. `In Transit` dekker alt fra lageret til siste strekning. `Arrived for Pickup` betyr at pakken venter på et utleveringssted. `Exception` dekker en utilgjengelig mottaker, feil adresse, avvisning, skade, tap, en pakke som ikke ble hentet i tide, forsinkelse, et mislykket første forsøk eller tollproblemer. `Suspected return` betyr at den leverende transportøren kan sende den tilbake. `Trajectory stalled` betyr ingen oppdatering på 15 dager, og `No Data Found` betyr at 4PX ikke finner noe på det nummeret: det kan være feilstavet eller mangle oppdateringer ennå.

## 4PX levering, henting og mislykket levering

4PX leverer ikke til døren din selv. Siden sier at pakken «overleveres til leveringsselskapet i destinasjonslandet», for eksempel [Royal Mail](carrier:royal-mail) i Storbritannia eller [USPS](carrier:usps) i USA. Når det skjer, viser boksen «Terminal Service Provider» på resultatsiden selskapets kontaktinformasjon og nettsted.

Leveringsforsøk, hentelapper, ombooking og hvor lenge en pakke blir liggende følger den transportørens regler, ikke 4PX': 4PX offentliggjør ingen. Notatet under `Arrived for Pickup` ber deg hente pakken «så snart som mulig for å unngå at den returneres av tjenesteleverandøren». Etter `Delivery attempt unsuccessful` bruker du «Tracking No.» og kontaktinformasjonen i den boksen for å spørre den lokale transportøren om ny levering eller henting.

## 4PX-pakke som ikke oppdateres, er borte eller returnert

**Ingen sporing ennå.** Siden til 4PX sier: «Det finnes for øyeblikket ingen spor av pakken din. Vent tålmodig eller kontakt selgeren for å forhøre deg om leveringsstatus.» `No Data Found` kan også skyldes en skrivefeil i nummeret.

**Stått stille i dagevis.** Etter 15 dager uten skanning plasserer 4PX pakken under `Trajectory stalled` og skriver at den kan være tapt eller forsinket, eller at en transportør ikke la inn skanningene sine. Sjekk den lokale transportørens egen sporing med «Tracking No.» først. Mer i [hvorfor sporing slutter å oppdateres](guide:tracking-not-updating).

**Levert, men ikke der.** 4PX' merknad under `Successful delivery` ber deg kontakte kundeservice for bekreftelse. Begynn med den lokale transportøren som sto for leveringen: se [levert men ikke mottatt](guide:delivered-not-received).

**Returnert eller tapt.** 4PX publiserer ingen reklamasjonsprosess eller frist for mottakere, og nettsidene beskriver returer og reklamasjoner som tjenester for selgere. Butikken eller markedsplassen har avtalen med 4PX, så be dem om refusjon eller en ny pakke, og spør den lokale transportøren om alt som skjedde ved leveringen.

## 4PX kundeservice og kontaktnummer

Lest 11. oktober 2026 oppgir 4PX' sporingsside én kontakt for alle under Help, Contact Us:

- **Telefon**: 0755-23508000, et nummer i Shenzhen, Kina (+86 755 2350 8000 fra utlandet). Ingen åpningstider eller språk oppgis.
- **E-post**: track@4px.com.
- **Adresse**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX oppgir ingen mottakerkontakt for Storbritannia, Irland, USA eller noe annet land. For alt rundt selve bestillingen går butikken raskere; til den endelige leveringen bruker du den lokale transportøren i boksen «Terminal Service Provider».

## Spor en 4PX-pakke med Peek

[Peek](/) kjenner igjen et `4PX…CN`-nummer med en gang. For et LP-nummer som slutter på CN viser appen «Checking tracking services…» og deretter «4PX has this parcel.» når 4PX kjenner det; hvis ikke velger du transportøren med «Change». En lenke fra track.4px.com med `#/result/0/` og nummeret leses som 4PX uansett hvilket nummer den inneholder, så den fungerer også for det lokale «Tracking No.». Bestillinger med flere pakker går til universelle sporingstjenester.

Peek leser 4PX på engelsk og viser statusen, historikken med stedet for hver skanning på et kart, leveringstidspunkt, destinasjonsland og den lokale transportøren med nummeret sitt, når den transportøren står på Peeks liste (for eksempel USPS). Pakken kan da følges der så snart den viser nyere fremgang. 4PX oppgir ingen forventet leveringsdato eller vekt.

Skanningstider leses i 4PX' tidssoner, og en skanning uten tidssone etter stedets lokale klokke, og vises i enhetens tidssone. Mens du har pakken åpen, eller på leveringsdagen med varsler på, sjekker Peek opptil hvert 10. minutt, og opptil annethvert minutt fra kl. 6:00 lokal tid den dagen pakken går ut til levering, så lenge 4PX' egen sporing svarer; ellers hver time. Via sporingstjenester er det hver time, hver 3. time etter en stille dag og opptil hvert 15. minutt på leveringsdagen under samme vilkår. På leveringsdagen sjekker Peek sjeldnere etter noen timer uten nytt. Når en annen transportør tar over leveringen, følger Peek deretter den leverende transportørens takt. Den kan varsle om hver skanning, bare viktige trinn eller «Delivery only». Etter to dager uten nytt (12 timer mens pakken fortsatt viser «Label created» eller «Received by carrier») sjekker Peek hver time, og hver 6. time etter sju dager uten nytt på «Label created». Når varslene for pakken er av og ingen har åpnet Peek eller pakkens lenke den siste timen, sjekker Peek den hver 6. time, også når den er ute til levering. Den kan ikke kontakte 4PX eller butikken for deg.

## Spørsmål om 4PX sporing

### Hvor har 4PX base?

I Shenzhen, Kina: sporingssiden oppgir 4PX Express Co., Ltd. i BaoAn District, ShenZhen. 4PX opplyser at selskapet ble grunnlagt i 2004.

### Er 4PX seriøst?

Ja, 4PX er et etablert kinesisk logistikkselskap som driver sin egen globale sporingsside og, sammen med Cainiao, en logistikkpark i Dongguan. Hvis siden viser `No Data Found`, sier 4PX at nummeret kan være feil eller ikke oppdatert ennå: sjekk det, og spør deretter butikken.

### Hva betyr «Parcel information received» for en 4PX-pakke?

Selgeren har opprettet forsendelsen og sendt opplysningene, men 4PX har ennå ikke mottatt pakken. Neste trinn, slik som `4px received shipment.`, kommer så snart pakken ankommer lageret til 4PX.

### Hvor lang tid tar frakt med 4PX?

4PX publiserer ingen leveringstider for mottakere, så anslaget du bør gå etter er det butikken eller markedsplassen viser for bestillingen din. Til selgere oppgir 4PX 3–10, 7–10 eller 15–28 virkedager for små pakker, avhengig av tjenesten. Hvis ingenting beveger seg på 15 dager, regner 4PX pakken som stanset.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – nummerregler, samlemerkelapper, oversettelse, boksen Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – merkelappforklaringer, overlevering til lokal transportør, melding uten spor
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-post, adresse
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamasjoner
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – selskap og selgertjenester
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – returer som selgertjeneste
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – grunnlagt i 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiao og 4PX logistikkpark
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – hva Peek viser
:::
