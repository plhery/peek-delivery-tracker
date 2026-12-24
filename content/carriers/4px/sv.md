---
title: 4PX spårning: nummer, statusar och vem du kontaktar
description: Spåra ett 4PX-paket från Kina: hur ett 4PX-nummer ser ut, vad varje status betyder, vem som levererar sista biten och vem du frågar vid stopp.
slug: 4px-spara-paket
published: 2026-12-02
updated: 2026-12-25
---

4PX (递四方速递, 4PX Express Co., Ltd.) är ett gränsöverskridande logistikföretag med bas i Shenzhen, Kina, som skickar paket utomlands åt näthandlare och lämnar över dem till en transportör i ditt land för sista sträckan. Spåra numret på 4PX egen webbplats, [track.4px.com](https://track.4px.com/), eller i rutan ovan. Numret kommer från butiken eller marknadsplatsen där du handlade, i leveransuppgifterna för din order.

## 4PX spårningsnummer: hur det ser ut

4PX publicerar inget exempelnummer; webbplatsen tar 5 till 50 bokstäver och siffror. Vanliga format, med påhittade siffror:

| Nummer | Vems det är |
| --- | --- |
| `4PX1234567890128CN` | 4PX, sedan 13 siffror och CN: 4PX eget nummer. |
| `LP1234567890123CN` | LP, 13 siffror och CN: sannolikt 4PX. |
| `LP12345678901234` | LP och 14 siffror, inget CN: [Cainiao](carrier:cainiao), AliExpress logistikreferens. |
| `RR000000005GB` | Ett [postalt spårningsnummer](guide:tracking-number-formats) som slutar på en landskod: posten i det landet, här Royal Mail. |
| `YT1234567890123456` | Inte 4PX utan [YunExpress](carrier:yunexpress). |

Peek godtar även gemener och mellanslag. 4PX resultatsida kan visa två nummer: "4PX Order No." och ett "Tracking No.", som tillhör transportören som levererar i ditt land. Butiken kan ge dig det lokala numret i stället för 4PX eget; 4PX webbplats svarar även på en del av dem.

## Förklaring av 4PX spårningsstatusar

4PX skanningsrader är vanligtvis på engelska, och webbplatsen kan översätta dem till förenklad kinesiska eller visa originaltexten. De rader som mottagare oftast ser, i den ordning ett paket passerar dem:

| Vad 4PX anger | Vad det betyder för dig |
| --- | --- |
| `Parcel information received` | Säljaren har skapat försändelsen. 4PX har inte paketet ännu. |
| `4px received shipment.` | 4PX har tagit emot paketet på sitt lager. |
| `Shipment arrived at facility and measured.` | Mätt på en 4PX-anläggning. |
| `Hand over to airline.` | Överlämnat till flygbolaget för flygningen utomlands. |
| `Arrival to the destination airport` | Har landat i ditt land. |
| `Customs clearance agent received the shipment in destnation country.` | Hos tullen i ditt land (stavfelet är 4PX eget). |
| `Released from customs: customs cleared.` | Tullbehandlingen är klar; paketet går vidare. |
| `In transit, it's progressing through post network` | Den lokala transportören har paketet. |
| `Out for delivery` | Hos chauffören, på väg till dig. |
| `Delivery attempt unsuccessful` | Chauffören kunde inte leverera det. |
| `Delivered, in/at mailbox` | Levererat i eller vid din brevlåda. |

`Shipping information received`, `Waybill generated`, `Shipping label created` och `Advance notice - package information received.` betyder samma sak som den första raden. `Shipping label created, usps awaiting item` innebär att en USPS-etikett finns men att USPS inte skannat paketet ännu; slutet "usps awaiting item" kan också dyka upp efter senare rader.

Utöver skanningarna placerar 4PX varje paket under en sammanfattande etikett. `receive forecast` är förhandsanmälan: 4PX har ordern men inte paketet. `In Transit` täcker allt från lagret till sista sträckan. `Arrived for Pickup` innebär att paketet väntar på ett utlämningsställe. `Exception` täcker onåbar mottagare, fel adress, vägran, skada, förlust, paket som inte hämtats i tid, försening, misslyckat första försök eller tullproblem. `Suspected return` innebär att den utdelande transportören kan skicka tillbaka det. `Trajectory stalled` betyder ingen uppdatering på 15 dagar, och `No Data Found` betyder att 4PX inte hittar något på numret: det kan vara felskrivet eller sakna uppdateringar ännu.

## 4PX leverans, upphämtning och misslyckad leverans

4PX levererar inte själv till din dörr. Webbplatsen anger att paketet "lämnas över till leveransföretaget i destinationslandet", till exempel [Royal Mail](carrier:royal-mail) i Storbritannien eller [USPS](carrier:usps) i USA. När det sker visar rutan "Terminal Service Provider" på resultatsidan företagets kontaktuppgifter och webbplats.

Leveransförsök, avier, ombokning och hur länge ett paket ligger kvar styrs av den transportörens regler, inte 4PX: 4PX publicerar inga sådana. Meddelandet under `Arrived for Pickup` ber dig hämta paketet "så snart som möjligt för att undvika att det returneras av tjänsteleverantören". Efter `Delivery attempt unsuccessful` använder du "Tracking No." och kontaktuppgifterna i den rutan för att fråga den lokala transportören om ny leverans eller utlämning.

## 4PX-paket som inte uppdateras, försvunnit eller returnerats

**Ingen spårning ännu.** 4PX webbplats säger: "Det finns för närvarande inga spår av ditt paket. Vänta tålmodigt eller kontakta säljaren för att fråga om leveransstatus." `No Data Found` kan också bero på ett felskrivet nummer.

**Fast i flera dagar.** Efter 15 dagar utan skanning placerar 4PX paketet under `Trajectory stalled` och anger att det kan vara försvunnet eller försenat, eller att en transportör inte matat in sina skanningar. Kolla den lokala transportörens egen spårning med "Tracking No." först. Mer i [varför spårning slutar uppdateras](guide:tracking-not-updating).

**Levererat men inte där.** 4PX meddelande under `Successful delivery` ber dig kontakta kundservice för bekräftelse. Börja med den lokala transportören som gjorde utdelningen: se [levererat men inte mottaget](guide:delivered-not-received).

**Returnerat eller försvunnet.** 4PX publicerar ingen reklamationsprocess eller tidsfrist för mottagare, och webbplatserna beskriver returer och reklamationer som tjänster för säljare. Butiken eller marknadsplatsen har avtalet med 4PX, så be dem om återbetalning eller ett nytt paket, och vänd dig till den lokala transportören om allt som hände vid leveransen.

## 4PX kundservice och kontaktnummer

Avläst 11 oktober 2026 listar 4PX spårningssajt en enda kontakt för alla under Help, Contact Us:

- **Telefon**: 0755-23508000, ett nummer i Shenzhen, Kina (+86 755 2350 8000 från utlandet). Inga öppettider eller språk anges.
- **E-post**: track@4px.com.
- **Adress**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX anger ingen mottagarkontakt för Storbritannien, Irland, USA eller något annat land. För allt som gäller ordern går butiken snabbare; för slutleveransen använder du den lokala transportören i rutan "Terminal Service Provider".

## Spåra ett 4PX-paket med Peek

[Peek](/) känner igen ett `4PX…CN`-nummer direkt. För ett LP-nummer som slutar på CN visar appen "Checking tracking services…" och sedan "4PX has this parcel." när 4PX känner till det; annars väljer du transportören med "Change". En länk från track.4px.com med `#/result/0/` och numret läses som 4PX oavsett vilket nummer den innehåller, så den fungerar även för det lokala "Tracking No.". Beställningar med flera paket går till universella spårningstjänster.

Peek läser 4PX på engelska och visar statusen, historiken med platsen för varje skanning på en karta, leveranstid, destinationsland och den lokala transportören med dess nummer, när den transportören finns i Peeks lista (till exempel USPS). Paketet kan då följas där så snart det visar nyare framsteg. 4PX anger inget beräknat leveransdatum eller vikt.

Skanningstider läses i 4PX tidszoner, och en skanning utan tidszon efter platsens lokala klocka, och visas i din enhets tidszon. Medan du har paketet öppet, eller på leveransdagen med aviseringar påslagna, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut från kl. 6:00 lokal tid den dag paketet går ut för leverans, så länge 4PX egen spårning svarar; annars en gång i timmen. Via spårningstjänster är det varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut på leveransdagen under samma villkor. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. När en annan transportör tar över leveransen följer Peek sedan den utdelande transportörens takt. Appen kan avisera om varje skanning, bara viktiga steg eller "Delivery only". Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek en gång i timmen, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Peek kan inte kontakta 4PX eller butiken åt dig.

## Frågor om 4PX spårning

### Var har 4PX sin bas?

I Shenzhen, Kina: spårningssajten anger 4PX Express Co., Ltd. i BaoAn District, ShenZhen. Enligt 4PX grundades företaget 2004.

### Är 4PX seriöst?

Ja, 4PX är ett etablerat kinesiskt logistikföretag som driver sin egen globala spårningssajt och, tillsammans med Cainiao, en logistikpark i Dongguan. Om webbplatsen visar `No Data Found` säger 4PX att numret kan vara fel eller inte uppdaterat ännu: kontrollera det och fråga sedan butiken.

### Vad betyder "Parcel information received" för ett 4PX-paket?

Säljaren har skapat försändelsen och skickat uppgifterna, men 4PX har ännu inte tagit emot paketet. Nästa steg, såsom `4px received shipment.`, kommer när paketet når 4PX lager.

### Hur lång tid tar frakt med 4PX?

4PX publicerar inga leveranstider för mottagare, så den uppskattning du bör gå efter är den som butiken eller marknadsplatsen visar för din beställning. Till säljare anger 4PX 3–10, 7–10 eller 15–28 arbetsdagar för små paket, beroende på tjänst. Om inget rör sig på 15 dagar betraktar 4PX paketet som avstannat.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – nummerregler, sammanfattande etiketter, översättning, rutan Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – etikettips, överlämning till lokal transportör, meddelande utan spår
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-post, adress
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamationer
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – företag och säljartjänster
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – returer som säljartjänst
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – grundat 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiao och 4PX logistikpark
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – vad Peek visar
:::
