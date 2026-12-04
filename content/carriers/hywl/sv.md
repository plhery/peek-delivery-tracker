---
title: HYWL spårning: Huiyi Logistics TRK-nummer och skanningar
description: Spåra ett HYWL-paket (Huiyi Logistics, 汇一物流) från Kina: hur TRK-nummer ser ut, vad engelska och kinesiska skanningar betyder och vem du kontaktar.
slug: hywl-spara-paket
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) är 深圳市汇一物流有限公司, ett logistikföretag i Shenzhen, Kina, som skickar paket utomlands åt näthandlare. Om en butik skickade din order med HYWL består ditt nummer av TRK och tolv ytterligare tecken, eller fyra bokstäver, två siffror, D, fyra siffror och fyra bokstäver: klistra in det i rutan ovan. HYWL:s egen spårning finns på dess webbplats på kinesiska, och stegen visas på engelska, kinesiska eller båda. HYWL anger inte vilket företag som levererar i ditt land.

## HYWL spårningsnummer: hur det ser ut

HYWL:s nummer har två format, båda 15 tecken långa. Med påhittade tecken:

| Nummer | Vad det är |
| --- | --- |
| `TRK000000000000` | TRK och tolv tecken, vart och ett en siffra eller en bokstav från A till F: formatet som HYWL:s webbplats ger som exempel. |
| `AAAA00D0000AAAA` | Fyra bokstäver, två siffror, D, fyra siffror och fyra bokstäver: HYWL:s andra format. |
| `TRK00000000000` | Bara elva tecken efter TRK: inte HYWL:s format. Kontrollera om ett tecken saknas. |

Ingen annan transportör i Peeks katalog använder något av formaten, men båda är svaga träffar, så Peek kollar med HYWL:s spårning innan ett nummer räknas som HYWL:s (mer nedan). Mellanslag, bindestreck och gemener spelar ingen roll i Peek. HYWL:s egen spårning läser numret exakt som det skrivs, så mata in det där med versaler.

**Var du hittar det.** Säljaren bokar paketet med HYWL och lämnar numret vidare i sitt leveransmejl eller på din ordersida. Hittar du det inte, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

**En spårningslänk.** En länk till HYWL:s spårning som slutar med `?number=` eller `?trackingNumber=` och ett nummer öppnar just det paketet. Klistra in hela länken i Peek: appen läser av numret och lägger direkt paketet under Huiyi Logistics.

## Förklaring av HYWL spårningsstatusar

HYWL:s historik ger varje steg en status och en formulering. Spårningen visar paketets status överst och sedan tidpunkt, text och plats för varje steg, med äldsta först. Statusarna:

| HYWL:s status | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Picked Up` | HYWL har tagit emot paketet. | "Received by carrier" |
| `In Transit` | Allt från att ha lämnat HYWL:s inlämningsställe i Kina till färden inom ditt land. | "In transit" |
| `Customs` | Ett tullsteg. De som finns i Peeks kod anger att Kinas exporttull är klar. | "In transit" för dessa, "At customs" för alla andra |
| `Out for Delivery` | Ute för leverans. | "Out for delivery" |
| `Delivered` | Levererat. | "Delivered" |

Formuleringarna säger mer. I den ordning ett paket får dem:

| Vad HYWL skriver | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) har tagit in paketet. Det är första steget, med en ort och en kontorskod. | "Received by carrier" |
| `Departed Pickup Point`, `离开收寄点` | Paketet har lämnat platsen där HYWL tog emot det. | "In transit" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Vid ett bearbetningscenter i Kina och sedan avgått därifrån. | "In transit" |
| `邮件到达处理中心`, `邮件离开处理中心` | Anlänt till ett bearbetningscenter och sedan lämnat det. | "In transit" |
| `Received by Carrier`, `承运商接收` | Transportören på HYWL:s linje har tagit emot paketet från HYWL. Det är inte en ny försändelse. | "In transit" |
| `Departure from`, `启运` | Lämnat platsen som anges inom parentes. | "In transit" |
| `In Transit`, `快件在该国内转运中, 干线中转` | På väg. Den kinesiska texten anger att paketet färdas inom Kina på huvudlinjen. | "In transit" |
| `Customs Clearance Completed`, `出口清关完成` | Kinas exporttull är klar. Inte tullen i ditt land. | "In transit" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Lämnat en internationell hubb och därefter nått en transithubb på vägen. | "In transit" |
| `Arrival at` | Anlänt till destinationslandet, angivet med sin landskod inom parentes. | "In transit" |
| `邮件在该国内转运中` | På väg inom destinationslandet. | "In transit" |
| `Arrival at Processing Center`, `Departure from Processing Center` | Vid ett bearbetningscenter i ditt land och sedan lämnat det, med din ort inom parentes. | "In transit" |
| `Dispatching`, `出门投递` | Ute för leverans. | "Out for delivery" |
| `Delivered`, `已妥投` | Levererat. | "Delivered" |

**Platser.** HYWL:s steg i ditt land anger din ort och ditt postnummer, och det första steget en ort och en kontorskod. Som plats för varje steg tar Peek bara orten, men stegets text behåller postnumret och eventuella namn efter "signed by" eller 签收人, så som HYWL skriver dem. En delad länk visar leveransen som "Delivered" och utelämnar de andra stegen som nämner din ort och ditt postnummer.

**Steg på två språk.** När HYWL skriver ett steg på engelska och sedan på kinesiska med samma plats (till exempel `Dispatching` och sedan `出门投递`), behåller Peek endast den engelska delen med platsen inom hakparenteser.

**Tider.** HYWL:s spårning skriver ut varje tid utan tidszon. Steg där platsen står på kinesiska, eller ligger i Shenzhen, Guangzhou, Dongguan, Huizhou eller Hongkong, anges i Pekingtid: på vintern är 20:00 där klockan 12:00 i London och 07:00 i New York.

**Fördaterade steg.** På HYWL:s spårningssida anges att personalen skapar ordrarna och uppdaterar spårningen i ett internt system. Historiken kan innehålla steg daterade senare än ögonblicket du tittar, och HYWL:s spårning visar dem ändå under en status som också kan ligga före i tiden. Peek håller tillbaka varje sådant steg från HYWL:s spårning tills dess tidpunkt passerat: ett steg i Kina efter Pekingtid, övriga tolkade som UTC. Peek går efter de steg det behåller, inte efter HYWL:s status. Ett fördaterat steg har ännu inte inträffat, inte ens `Delivered`.

## Vem levererar paket från HYWL

HYWL:s webbplats anger att företaget erbjuder linjer med utlandsleverans, men nämner inte något leveransföretag, och HYWL:s spårning ger varken företaget eller dess nummer för paketet. Peeks kod namnger inte heller något för något land. Därför vet Peek inte vem som levererar HYWL-paket i USA, Storbritannien, Irland, Kanada eller Australien och kan inte lämna över paketet till dem.

HYWL:s egna steg löper ända fram till leverans: `Dispatching`, sedan `Delivered`. Peek hittade inga leveranstider för HYWL och inga regler för leveransförsök, avier, utlämningsställen eller liggtid: det styrs av det levererande företaget. Om en leverans går fel, fråga säljaren vilket företag som levererar din order och om dess spårningsnummer, och se sedan [missad leverans](guide:missed-delivery).

## HYWL-paket som inte kommer fram eller spårning som fastnat

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** HYWL:s spårning säger detta när den inte hittar numret eller inte kan svara: "kan inte hämta spårningen just nu, kontrollera att numret stämmer eller försök igen senare". Kontrollera numret tecken för tecken i versaler. Om inget dyker upp efter några dagar, fråga säljaren om paketet verkligen har skickats.

**"已查到单号，暂无更多轨迹节点。"** "Numret hittat, inga fler spårningssteg just nu": ordern finns, men HYWL har inte lagt in några steg på den ännu. Fråga säljaren när paketet lämnades över.

**HYWL:s spårning visar mer än Peek.** Peek håller tillbaka stegen på HYWL:s spårning som är daterade efter kontrolltillfället, så HYWL:s sida kan visa steg som Peek inte visar. Kontrollera deras tider: ett fördaterat steg har inte hänt ännu. Gå efter leveransuppskattningen från butiken och fråga säljaren när den passerat. Mer i [varför spårning slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Inget efter `Arrival at`.** Paketet har kommit till ditt land. I Irland och resten av EU tas €3 i tullavgift per produktslag ut på en nätorder utanför EU värd €150 eller mindre (sedan 1 juli 2026) samt, sedan 1 november 2026, en EU-hanteringsavgift på €2 per produktslag oavsett värde. HYWL anger inte vem som betalar dem. Om du ombeds betala importavgifter, se [paket som hålls i tullen](guide:customs). Om det står stilla i dagar, fråga säljaren vilket företag som levererar det och under vilket nummer.

**`Delivered`, men inget kom.** Kontrollera först stegets tidpunkt: ligger den fortfarande framåt i tiden har steget inte hänt. Har den passerat, meddela säljaren och fråga vilket företag som levererade. Se [levererat men inte mottaget](guide:delivered-not-received).

**Försvunnet eller returnerat.** Säljaren bokade paketet hos HYWL, så det är säljaren eller marknadsplatsen du ska be om återbetalning eller ett nytt paket. Se [borttappade paket](guide:lost-parcel) och [returnerat till avsändaren](guide:returned-to-sender).

## HYWL kontaktnummer och kundservice

Avläst 30 oktober 2026 är HYWL:s webbplats på kinesiska och skriven för säljare som bokar försändelser. Den anger en adress i distriktet Yantian i Shenzhen och 待补充 ("läggs till senare") där telefonnummer och e-post ska stå.

Säljaren bokade paketet med HYWL och är den du frågar om din beställning, och marknadsplatsen om säljaren inte svarar.

## Spåra ett HYWL-paket med Peek

[Peek](/) kan inte vara säker på ett HYWL-nummer enbart på utseendet. Klistra in det ändå: Peek följer fler än 4 500 transportörer. När du lägger till det frågar Peek HYWL:s spårning ("Checking tracking services…") och visar "Huiyi Logistics has this parcel." när spårningen känner igen numret. Annars trycker du på "Change" och väljer Huiyi Logistics under "Fits this number" (att skriva HYWL eller 汇一物流 hittar det också), eller använder "Change carrier" på ett paket du redan lagt till.

Om du lägger till ett TRK-nummer utan att välja transportör och HYWL ännu inte listar det, visar Peek "Probably Huiyi Logistics" och "Waiting for Huiyi Logistics’s first scan" och fortsätter fråga. Efter en vecka ber appen dig kontrollera numret eller välja en annan transportör.

Peek visar status, varje steg med dess plats och destinationslandet när HYWL:s data innehåller det. Steg i Kina läses i Pekingtid, för övriga avgörs lokal klocka utifrån platsen eller etappen, och varje tid visas i din enhets tidszon, nyaste först; på peektracker.com och i iPhone- och Android-apparna slutar historiken med "Times are in your time zone:" och zonens namn. Ursprungslandet utelämnas. Medan paketet är på väg kan rutten på din egen karta sluta i din ort; delade länkar visar den inte. HYWL ger inget beräknat leveransdatum, vikt, levererande företag eller dess nummer, avsändar- eller mottagarnamn eller leveransbevis, så Peek visar inget av det.

När HYWL:s spårning inte går att nå frågar Peek spårningstjänster i stället och visar den historik de lagrar, med deras ord. Deras kopior kan visa fördaterade steg, men ett steg daterat mer än en timme efter Peeks kontroll blir aldrig paketets status. Kontrollera alltså tiden för varje steg.

Peek stannar kvar vid HYWL:s spårning: om säljaren ger dig det lokala leveransföretagets nummer, lägg till det som ett eget paket. Medan du har paketet öppet, eller på leveransdagen med aviseringar påslagna, kontrollerar Peek upp till var 10:e minut. Med `Dispatching` eller `出门投递` visar paketet "Out for delivery", och under samma villkor kontrollerar Peek upp till varannan minut, men bara medan HYWL:s egen spårning svarar, på det stegets dag och från kl. 6:00 lokal tid; medan spårningstjänster svarar är det en gång i timmen, var 3:e timme efter en tyst dag, och den dagen upp till var 15:e minut endast medan du har paketet öppet eller aviseringar på. Annars, och efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier"), kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Appen kan avisera vid varje skanning, bara viktiga steg eller bara leveransen: "Important steps" omfattar `Dispatching` och `Delivered`, inte HYWL:s exporttull eller sortering. Peek kan inte kontakta HYWL eller säljaren åt dig.

## Frågor om HYWL spårning

### Vad är HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), ett logistikföretag i Shenzhen, Kina. Företaget anger att det grundades 2013 och skickar paket utomlands åt gränsöverskridande näthandlare och handelsföretag. Dess nummer börjar med TRK eller har ett D mellan siffror.

### Var kan jag spåra ett HYWL-paket?

I rutan ovan, eller på HYWL:s spårning på szhywl.it.com på kinesiska: skriv in numret med versaler och tryck på 官网查询. Den andra knappen, 17TRACK 查询, öppnar samma nummer på spårningstjänsten 17TRACK.

### Vad betyder 出门投递 och 已妥投 i HYWL-spårningen?

出门投递 betyder ute för leverans, `Dispatching` i HYWL:s engelska text. 已妥投 betyder levererat: `Delivered`. Kontrollera stegets tid: HYWL:s spårning visar även fördaterade steg, och de har inte hänt ännu.

### Vem levererar HYWL-paket i mitt land?

HYWL anger inte det, och dess spårning ger varken leveransföretag eller nummer; Peeks kod namnger inte heller något. Fråga säljaren vilket företag som levererar din beställning.

### Vem kontaktar jag om ett försvunnet HYWL-paket?

Säljaren du beställde från: denne bokade paketet hos HYWL. HYWL:s webbplats listar inget telefonnummer eller e-postadress, bara 待补充 ("läggs till senare").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – företagsnamn, Shenzhen, 2013, kunder och tjänster, leverans utomlands, spårningens två knappar, adress i Yantian, telefon och e-post "läggs till senare"
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – publik spårning, ordrar och spårning skötta i backoffice, meddelanden, tider utskrivna som lagrade, länken som öppnar ett paket
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tull per produktslag upp till €150 sedan 1 juli 2026, €2 hanteringsavgift sedan 1 november 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – namn, nummerformat och deras svaga matchning, länkar, koder, formuleringar och stadier, engelsk del av tvåspråkiga steg, platser och postnummer, Pekingklocka, fördaterade steg hålls tillbaka, inget levererande företag, vad Peek visar och utelämnar
:::
