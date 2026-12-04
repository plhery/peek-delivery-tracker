---
title: Techlink spårning: ZHPHD-nummer, statusar och hjälp
description: Spåra ett Techlink-paket (智禾) från Kina: hur ett ZHPHD-nummer ser ut, vad skanningarna betyder, vem som levererar och vad du gör om spårningen stannar.
slug: techlink-spara-paket
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) är ett logistikföretag i Shenzhen som skickar paket från Kina till Europa och Amerika åt nätsäljare. Dess nummer börjar med ZHPHD och slutar med ML: skriv in ditt på Techlinks spårningssida, www.techlinksz.cn/trajectory, eller i rutan ovan. Butiken som skickade din beställning ger dig numret tillsammans med leveransuppgifterna.

## Techlink spårningsnummer: hur det ser ut

Techlink publicerar inget nummerformat. Dess fraktsedlar har 19 tecken: ZHPHD, sex siffror som utgör ett datum (år, månad, dag), ytterligare sex siffror och ML. Med påhittade siffror:

| Nummer | Vad det är |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, ett datum, sex siffror, ML: en Techlink-fraktsedel. |
| `ZHPHD261301000000ML` | Månad 13 är inget datum: inte Techlinks format. Kontrollera om du skrivit fel. |
| `RR482910576CN` | Två bokstäver, nio siffror och CN: ett nummer från [China Post](carrier:china-post), inte Techlink. |

Gemener och mellanslag spelar ingen roll när du klistrar in numret i Peek. Om du har ett nummer med ett annat format, se [format på spårningsnummer](guide:tracking-number-formats).

**Var du hittar det.** Techlinks kunder är säljare. Företagets startsida anger att dess småpaketlinjer till Europa och Amerika betjänar säljare på Amazon, Walmart och "TK" samt fristående nätbutiker. Den nämner inte AliExpress, Temu eller Shein. Säljaren bokar paketet och skickar numret vidare, vanligtvis i leveransmejlet eller på din beställningssida. Om du inte hittar det, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number).

## Techlinks spårningsstatusar förklarade

Techlinks spårningssida tar upp till 40 nummer åt gången, ett per rad eller åtskilda med kommatecken. Sidan är på kinesiska även efter att du växlat menyn till engelska. För varje nummer visar den senaste skanningen, hur många skanningar som finns (`条轨迹`, "skanningar") samt länderna paketet skickas från och till på kinesiska. Klicka på raden, eller på `展开全部` ("visa allt"), för att se varje skanning med tid och plats.

En färgad symbol framför varje nummer sammanfattar den senaste skanningen: ▤ på Techlinks lager, ➤ på väg eller ute för leverans, en grön ✓ levererat, ett rött ! ett problem som en misslyckad leverans, och ? inget hittat.

Techlink publicerar ingen lista över sina skanningar. Den registrerar varje skanning på engelska och kinesiska, med tidpunkt och i de flesta fall land. De rader som setts i dess spårning hittills:

| Techlink skriver | Vad det betyder för dig |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Säljaren har skickat orderns uppgifter till Techlink. Techlink har inte paketet ännu. |
| `Parcel has been received and processed at original facility` (仓库入库) | Paketet har registrerats in på Techlinks lager i Kina. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Det är packat för utlandslinjen och på väg att lämna Kina. |
| `Departed from the original facility` | Det har lämnat Techlinks lager i Kina. |
| `Export customs declaration completed` | Fastlandskinas exportdeklaration, registrerad efter att paketet lämnat lagret. Paketet hålls inte kvar i tullen. |
| `Parcel is in transit to origin airport` | På väg genom Kina från lagret till avreseflygplatsen. |
| `Depart from the original airport` | Flyget har lyft från flygplatsen i Kina. |
| `Arrive at the destination airport` | Flyget har landat i mottagarlandet. Importtullklarering följer härnäst. |
| `Shipment Received at Facility` | Det har nått en knutpunkt i mottagarlandet efter flyget. |
| `Your shipment has arrived at sorting center` | Det är på en sorteringscentral i mottagarlandet efter flyget. |
| `Your shipment has been processed at sorting center and ready for shipping` | Sorteringscentralen har sorterat det för nästa etapp. |
| `Your shipment has departed from the transit origin` | Det har lämnat sorteringscentralen för nästa etapp. |
| `In transit, it is currently in transit to the next facility` | Det är på väg mellan två anläggningar i mottagarlandet. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | För ett paket till Australien: J&T Express Australia har tagit över det från Techlink efter flyget. J&T:s kundtjänstnummer kan följa. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australias skanning: det har lämnat en transitcentral för nästa etapp. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australias skanning: det är på en distributionscentral och görs redo för nästa etapp. |

I Peek har paketet statusen "Label created" efter första raden, "Received by carrier" efter den andra och "In transit" efter var och en av de övriga.

För ett nummer den inte känner till visar sidan `查询不到轨迹` ("ingen spårning hittades"), `未知 → 未知` (okända länder) och `暂无最新轨迹` ("ingen senaste skanning ännu").

## Vem levererar Techlink-paket

Techlink anger det inte. Företagets startsida beskriver dörr-till-dörr-linjer: flygfrakt från Kina, tullklarering genom ett eget bolag utomlands grundat 2023 samt leverans via egna konton hos transportörer i mottagarlandet. Ingen av dessa transportörer namnges på webbplatsen, och spårningen visar inget transportörsnamn. I Italien visar dock historiker som Peek läst att paket går till [iMile](carrier:imile): Techlinks spårning förmedlar iMiles rader, som börjar med centralens namn inom hakparenteser, som i `【Milan center】Parcel shipped to【VEN 07】.` I Australien tar [J&T Express Australia](carrier:j-and-t-au) över paket från Techlink efter flyget: dess skanningar visas i Techlinks historik från `The parcel has been successfully picked up and is being prepared for transportation.` (se tabellen ovan). I USA förmedlar Techlink skanningar från [YWE](carrier:ywe), som levererar vissa paket där, såsom `Parcel departed from Facility.` och `Parcel received by local Facility.` (dess leveransstation), ända fram till `Parcel is out for delivery.` eller en misslyckad leverans.

Uppgifterna i spårningen kan innehålla den levererande transportörens eget nummer, men utan transportörens namn, och Techlinks sida har inget fält för det. När du väl vet vilken transportör som levererar finns resten i dess spårning, och dess regler gäller för leveransförsök, avier, utlämningsställen och liggtid. Techlink publicerar inga av dessa.

Techlinks dörr-till-dörr-express finns med betald tull (DDP) eller obetald tull (DDU). Vilket alternativ säljaren bokade avgör om importavgifter kan falla på dig: se [paket som fastnat i tullen](guide:customs).

## Techlink-paket kommer inte fram eller spårningen står stilla

**Endast `Parcel electronic information received`.** Säljaren har bokat paketet, men det har inte nått Techlinks lager. Om inget följer på flera dagar, fråga säljaren om det har skickats.

**Fast efter `Arrive at the destination airport`.** Flyget har landat i ditt land. Importtull och överlämning till den lokala transportören kommer härnäst och kan innebära dagar utan skanning. Efter den här raden har Techlinks spårning hittills bara visat steg inne i mottagarlandet: en knutpunkt, en sorteringscentral och vägen vidare därifrån — de fem raderna med början på `Shipment Received at Facility` i tabellen ovan — samt för vissa paket den levererande transportörens egna skanningar med dess ord, fram till `Parcel is out for delivery.`, leveransen eller en misslyckad leverans. Om det förblir tyst, fråga säljaren vilken transportör som levererar i ditt land och be om dess nummer. Mer i [varför spårningen slutar uppdateras](guide:tracking-not-updating) och [spåra ett paket från Kina](guide:tracking-from-china).

**Inget hittat.** Kontrollera numret med säljaren: ett ZHPHD-nummer har exakt 19 tecken. Ett paket som säljaren nyss bokat kanske inte heller visar något ännu.

**Förlorat, skadat eller levererat men inte där.** Techlink publicerar ingen reklamationsprocess för mottagare. Säljaren har avtalet med Techlink, så be säljaren eller marknadsplatsen om återbetalning eller ett nytt paket. Se [förlorade paket](guide:lost-parcel) och [levererat men inte mottaget](guide:delivered-not-received); för en Amazon-beställning, [spåra Amazon-beställningar](guide:amazon-orders).

## Techlink kontaktnummer och kundtjänst

Techlinks webbplats, www.techlinksz.cn, listar inget telefonnummer, ingen e-postadress och ingen kontorsadress. Länken 联系我们 (kontakta oss) leder ingenstans, och webbplatsen har ingen chatt och inget kontaktformulär.

För allt som rör din beställning är det säljaren du ska fråga. För ett leveransproblem i ditt land frågar du den lokala transportören när du väl vet vilken det är.

## Spåra ett Techlink-paket med Peek

[Peek](/) identifierar Techlink direkt för ett ZHPHD-nummer: ingen annan transportör i katalogen använder den formen. Det finns ingen Techlink-länk att klistra in, eftersom spårningssidan inte lägger in numret i adressen.

Peek läser Techlinks egen spårning, samma som spårningssidan använder, och visar statusen, varje skanning med sitt land samt mottagarlandet. Techlinks engelska rader visas precis som företaget skriver dem. Dess egna skanningar i Kina, samt varje skanning utomlands som börjar med en centrals namn inom parentes (`【…】`), tolkas enligt kinesisk tid; J&T Express Australias skanningar för ett paket till Australien enligt Sydneytid oavsett vilken delstat depån ligger i; alla andra skanningar enligt respektive lands tid. Peek visar varje tidpunkt i din enhets tidszon. Techlink anger inget beräknat leveransdatum, ingen vikt och inget tjänstenamn, så Peek visar inga sådana.

När Techlinks post innehåller den levererande transportörens nummer tittar Peek på dess form. Ett internationellt postförsändelsenummer (två bokstäver, nio siffror, två bokstäver) pekar på mottagarlandets postverk; ett nummer som bara en transportör i Peeks katalog använder pekar på den transportören. När Peek läser den transportörens egen spårning frågar den där och byter till den så snart den visar händelser lika nya som Techlinks. Paketet behåller sitt ZHPHD-nummer och visar det andra numret tillsammans med det. Annars stannar Peek på Techlinks spårning, vars rader hittills slutar vid `Arrive at the destination airport` eller några steg senare i mottagarlandet: räkna med att historiken slutar där.

Medan du har paketet öppet, eller på dess leveransdag med aviseringar på, kontrollerar Peek upp till var 10:e minut, och upp till varannan minut från kl. 06.00 lokal tid den dag paketet går ut för leverans så länge Techlinks egen spårning svarar (enbart via spårningstjänster varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen); annars varje timme. Efter två dagar utan nyheter (12 timmar så länge paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter i "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. För aviseringar väljer du "Every scan", "Important steps" eller "Delivery only". Peek kan inte kontakta Techlink eller säljaren åt dig.

## Frågor om Techlink spårning

### Vad är Techlink?

Techlink är 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), ett företag som skickar paket från Kina åt nätsäljare, med småpaketlinjer till Europa och Amerika. Dess webbplats är www.techlinksz.cn.

### Vad är ett ZHPHD-spårningsnummer?

En Techlink-fraktsedel: ZHPHD, sex siffror som utgör ett datum, ytterligare sex siffror och ML. Spåra det på Techlinks spårningssida eller i Peek, som känner igen det direkt.

### Vem levererar Techlink-paket?

En transportör i ditt land som Techlink inte namnger; i Italien har dess spårning förmedlat iMiles skanningar, i USA YWE:s och i Australien J&T Express Australias, som tar över paket efter flyget. Spårningen kan innehålla den transportörens nummer utan namnet, så fråga säljaren vilken transportör det är eller låt Peek följa numret när dess form avslöjar transportören.

### Varför har min Techlink-spårning stannat?

De skanningar som setts i Techlinks spårning hittills slutar när flyget landar i ditt land (`Arrive at the destination airport`) eller några steg senare, på en knutpunkt eller sorteringscentral där eller på väg mellan två anläggningar (`In transit, it is currently in transit to the next facility`); för vissa paket förmedlar Techlink också den levererande transportörens skanningar, fram till `Parcel is out for delivery.`, leveransen eller en misslyckad leverans. Vad som händer efter överlämningen syns i den lokala transportörens spårning, så fråga säljaren om den transportören och dess nummer, och kontakta säljaren om paketet är försenat.

:::sources
- [Techlink: 智禾官网 (startsida)](http://www.techlinksz.cn/) – företagsnamn, småpaketlinjer till Europa och Amerika, Amazon, Walmart, TK och fristående butiker, DDU och DDP dörr-till-dörr, tullklarering utomlands och bolaget från 2023, leveranskonton på destinationen, kontaktlänk utan mål
- [Techlink: 轨迹跟踪 (spårning)](http://www.techlinksz.cn/trajectory) – upp till 40 nummer, kinesisk sida, länder, statussymboler, svar för ett okänt nummer
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD-nummerformat, skanningstexter på engelska och kinesiska, iMiles rader i Italien, J&T Express Australias övertagande i Australien, YWE:s skanningar i USA, spårningens svar och den levererande transportörens nummer, vad Peek visar
:::
