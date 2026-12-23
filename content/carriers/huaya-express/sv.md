---
title: Huaya Express spårning: HYYT-nummer och var de slutar
description: Spåra ett paket med Huaya Express (华亚运通) från Guangzhou: formatet HYYT…GZ, vad skanningar betyder, varför uppdateringar stannar och kontakt.
slug: huaya-express-spara-paket
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) är en speditör i Guangzhou som skickar onlinebeställningar utomlands från Kina. Huaya publicerar inget nummerformat; de fraktsedlar Peek känner till är `HYYT`, tolv siffror och `GZ`: klistra in ditt i rutan ovan eller följ länken 物流跟踪 (logistikspårning) i toppmenyn på hyytgz.com. Huayas spårning slutar vid `It has been handed over to the service provider.` eller efter några av den lokala transportörens skanningar (i USA ibland ända till `Delivered`), och anger aldrig den transportören eller dess nummer, förutom på en linje via DHL i Tyskland och en linje till Mexiko, där den kopierar DHL:s och J&T Express skanningar, samt på en svensk linje som nämner Early Bird.

## Huaya Express spårningsnummer: hur det ser ut

Huaya publicerar inget nummerformat. Uppbyggnaden Peek känner till är HYYT, tolv siffror och GZ. Exempelnummer, alla påhittade:

| Nummer | Vad det är |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, tolv siffror, GZ: formatet för en fraktsedel hos Huaya Express. |
| `HYYT00000000017GZ` | Elva siffror: en tappades bort vid kopiering. Kopiera numret igen från säljarens meddelande. |
| `RR482910576CN` | Ett postspårningsnummer som slutar på CN: [China Post](carrier:china-post) spårar det, inte Huaya. |

Peek läser numret med eller utan mellanslag, med stora eller små bokstäver.

**Att få tag på numret.** Huaya arbetar åt butiker: startsidan nämner Shopify-butiker, Vova, DHgate (敦煌) och Facebook-säljare. Numret kommer alltså från butiken du beställde av; om det inte har dykt upp, se [hur du hittar ditt spårningsnummer](guide:find-tracking-number). Huayas spårning tar också emot butikens orderreferens, inskriven exakt som butiken skrev den inklusive bindestreck.

**En spårningslänk med en IP-adress.** Huayas spårning ligger inte på hyytgz.com utan på en numerisk adress över vanlig HTTP. Klistra in en länk dit, med `trackIndex.htm`, `documentCode=` och ditt nummer i, direkt i Peek. Länken 物流跟踪 i sidfoten öppnar i stället spårningstjänsten 17TRACK.

## Huaya Express spårningsstatusar förklarade

Huayas spårning har en kinesisk och en engelsk version. De skanningsrader Peek känner till därifrån är på engelska, utom lagermottagningen och vissa senare rader om flygplats, flyg, tull och överlämning som kan komma på kinesiska, samt en rad från Sverige på svenska. I den ordning ett paket får dem:

| Huaya säger | Vad det betyder för dig |
| --- | --- |
| `Shipping Label Created` | Etiketten hos transportören som ska leverera i ditt land finns: endast orderdata, Huaya har inte paketet ännu. |
| `Shipment not yet received or processed` | Också den levererande transportörens rad, vidarebefordrad innan paketet når Huayas inlämningsställe: den transportören har bara orderdata och Huaya har inte heller paketet ännu. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya har paketet på sitt lager i Guangzhou: den första skanningen i deras händer. Den kinesiska raden säger att det anlänt till mottagningsplatsen. |
| `Package departed from the warehouse` | Det har lämnat det lagret. |
| `Customs export clearance completed` | Det kinesiska fastlandet har klarerat det för export. Ditt lands importkontroll kommer senare. |
| `Package handed over to airline` | Överlämnat till flygbolaget för den internationella sträckan. |
| `Shipment Announced` | Huaya har underrättat transportören som ska leverera i ditt land. Den transportören har inte tagit emot det ännu. |
| `Package in transit to destination country` | På väg till ditt land. |
| `Package arrived at destination country` | Det har nått ditt land. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Ditt lands tull har släppt igenom det; den lokala transportören måste fortfarande hämta det. |
| `It has been handed over to the service provider.` | Den lokala transportören har hämtat det. Huaya namnger varken den transportören eller dess nummer, och de rader Peek känner till efter denna är en amerikansk transportörs skanningar: `Arrived at Origin Hub`, på dess första hubb vid Chicagos O'Hare-flygplats, sedan `Departed Origin Hub`, `Arrived at Destination Hub` (hubben närmast dig), `Departed Destination Hub`, `Arrived At Warehouse`, dess lager före utkörningsrundan, `Out for Delivery`, själva rundan ("Out for delivery" i Peek), och `Delivered`, i din ort ("Delivered" i Peek). |
| `Din leverans ?r bokad med Early Bird.` | Betyder "Din leverans är bokad med Early Bird": i Sverige kommer [Early Bird](carrier:early-bird) att leverera paketet. Huayas spårning skriver `ä` i `är` som `?`. |

Huayas tider kommer utan tidszon: de anges i Pekingtid, utom på de DHL-skanningar den kopierar och den amerikanska transportörens skanningar i en amerikansk ort, som behåller lokal tid där paketet skannades, samt på de J&T Express-skanningar den kopierar på en linje till Mexiko, som använder Mexico City-tid. Om spårningen inte har något för ett nummer upprepar kolumnen 参考号 (referens) numret och resten av raden förblir tom.

## Vem levererar Huaya Express-paket

Huayas spårningshistorik namnger inget utkörningsföretag och inget andra nummer, bortsett från DHL i de DHL-skanningar den kopierar på en linje via Tyskland, J&T Express i de skanningar den kopierar på en linje till Mexiko och Early Bird i den svenska raden. Webbplatsen reder inte heller ut det: dess sidor för säljare säger emot varandra. Sidan för Storbritannienlinjen slutar med USPS, och sidan för Australienlinjen låter paketet flygas till USA för USPS. Transportören som levererar ditt paket är den som säljaren anger, så fråga säljaren efter den transportören och dess spårningsnummer. Importavgifter behandlas i [paket som hålls i tullen](guide:customs).

## Huaya Express-paket kommer inte fram eller spårningen har fastnat

**Sista raden `It has been handed over to the service provider.`** Huayas spårning kanske inte lägger till något efter den: de senare rader som hittills setts är en amerikansk transportörs skanningar, från `Arrived at Origin Hub` ända till `Delivered`. Paketet reser nu under den lokala transportörens eget nummer: fråga säljaren efter transportören och det numret, och spåra det där. Bakgrund i [spåra ett paket från Kina](guide:tracking-from-china).

**Väntar efter importtullraden.** Tullen är klar och paketet väntar på att den lokala transportören ska hämta det. Om flera dagar går utan överlämningsrad, säg till säljaren. Se [varför spårningen slutar uppdateras](guide:tracking-not-updating).

**Inget resultat.** Peek tolkar Huayas svar på ett okänt nummer (ovan) som att Huaya listar försändelsen utan skanning ännu: Peek fortsätter att kontrollera och visar "Waiting for Huaya Express", utan begäran om att kontrollera numret. Kontrollera därför själv vad du skrivit in mot säljarens meddelande: HYYT, tolv siffror, GZ. Om det stämmer och Huaya fortfarande inte har något, be säljaren bekräfta att paketet bokades med Huaya.

**Försenat, borttappat eller returnerat.** Huayas reklamationsvillkor är skrivna för butikerna som bokar hos dem, inte för dig. Be säljaren om ett nytt paket eller återbetalning, och om säljaren slutar svara, öppna en tvist på marknadsplatsen du handlade på. Se [borttappade paket](guide:lost-parcel), [returnerat till avsändaren](guide:returned-to-sender) och [levererat men inte mottaget](guide:delivered-not-received).

## Huaya Express kontaktnummer och kundtjänst

Vad hyytgz.com anger, allt på kinesiska:

- **Telefon**: 18039073131, som sajten kallar företagets kundservicelinje (公司服务热线), 19927659392 och på kontaktsidan 15659593733 (även på WeChat). Det är kinesiska mobilnummer: lägg till +86 när du ringer utanför det kinesiska fastlandet. Inga öppettider eller språk anges.
- **E-post**: 2065332407@qq.com, en QQ Mail-adress märkt som företagets e-post (公司邮箱).
- **Formulär**: sidan 投诉建议 (klagomål och förslag) ber om ditt namn, mobilnummer, din e-postadress och ditt meddelande.
- **Plats**: Baiyun-distriktet i Guangzhou (广州市白云区), som anges i sidfoten på dess sidor.

Sidorna 关于我们 (om oss) och 服务网点 (kontor) innehåller inget mer än en rubrik, och ingen sida är skriven för mottagare. Börja med butiken för allt som rör din beställning.

## Spåra ett Huaya Express-paket med Peek

Klistra in ett HYYT…GZ-nummer, eller en länk till Huayas spårning med det efter `documentCode=`, så lägger [Peek](/) direkt in det under Huaya Express: i Peeks katalog tillhör den uppbyggnaden enbart Huaya. En butiks orderreferens ser inte ut på något särskilt sätt, men Peek följer mer än 5 500 transportörer: ange referensen och välj sedan Huaya Express under "Change" (华亚运通 eller GZHY får också fram den). För ett paket du redan lagt till använder du "Change carrier". Peek visar då även numret som Huaya spårar beställningen under. Peek tar dock bort bindestreck, så sök upp en referens med bindestreck direkt i Huayas egen spårning.

Peek hämtar sina uppdateringar från Huayas egen spårning: varje rad med Huayas egna ord och plats när den finns, plus destinationslandet. Etikettraden och `Shipment not yet received or processed` visas som "Label created", lagerskanningen som "Received by carrier", de senare raderna ovan som "In transit", och den amerikanska transportörens `Out for Delivery` och `Delivered` som "Out for delivery" och "Delivered". Tiderna konverteras från Pekingtid till din enhets tidszon (DHL:s kopierade skanningar och den amerikanska transportörens skanningar i en amerikansk ort från tiden där paketet skannades, J&T Express kopierade skanningar från Mexico City-tid); på peektracker.com och i iPhone- och Android-apparna avslutas historiken med "Times are in your time zone:" och dess namn. Om Huayas spårning visar en rad vars tid ännu inte har infallit i Peking utelämnar Peek den ur skanningarna fram till dess. Peek håller även tillbaka en rad som historiken visar skrevs mer än tolv timmar före tiden den bär, eller mer än sex timmar före den under samma sekund som en sådan rad: en prognos, inte en skanning. Historiken inleds då med "Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." tills paketet är levererat eller returnerat, och "Show them" listar dessa rader i grått, var och en med "Predicted for" och sin dag så länge dagen inte har kommit, "Written in advance for" när den har passerat; de räknas aldrig som en skanning, ändrar inte statusen och skickar ingen avisering. Är en av raderna en leverans vars tid har kommit, och ingen skanning säger att paketet levererats eller returnerats, lägger Peek till under statusen: "Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express." Huaya anger inget leveransdatum, så Peek visar inget.

Huayas historik ger inte Peek något utkörningsföretag eller nummer att följa, så Peek stannar hos Huayas spårning, vars historik slutar vid överlämningsraden eller med en amerikansk transportörs skanningar efter den, ibland ända till leveransen; bara på en linje via DHL i Tyskland eller en linje till Mexiko fortsätter den, med de DHL- eller J&T Express-skanningar Huaya kopierar. För att följa resten lägger du till den lokala transportörens nummer från säljaren som ett andra paket.

Peek räknar båda tullraderna som i transit eftersom de rapporterar klarering, inte kvarhållning, men den kinesiska `航班落地，清关中` (landat, tullklarering pågår) som "At customs". Av Huayas egna rader aviserar alltså "Important steps" (leverans, hämtning, tull, missade försök och returer) bara vid den raden, och "Delivery only" förblir tyst. DHL:s och J&T Express kopierade skanningar samt den amerikanska transportörens aviserar som vilken transportör som helst: även utkörningsrundan och leveransen under "Delivery only".

## Frågor om Huaya Express-spårning

### Vad är Huaya Express (华亚运通)?

Det är 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), en speditör i Guangzhou som skickar åt Shopify-butiker, Vova, DHgate och Facebook-säljare. Webbplatsen uppger att den främst använder China Post, egna tullinkluderade linjer till USA och Europa, linjer för känsligt gods samt de fyra stora expressföretagen.

### Hur ser ett spårningsnummer från Huaya Express ut?

Huaya publicerar inget nummerformat; de fraktsedlar Peek känner till har 18 tecken: `HYYT`, tolv siffror och `GZ`. Klistra in det i rutan ovan i Peek (som känner igen Huaya Express direkt) eller öppna Huayas spårning via länken 物流跟踪 i toppmenyn på hyytgz.com.

### Varför har min Huaya-spårning stannat vid "It has been handed over to the service provider."?

Huayas etapp tar slut så snart en lokal transportör i ditt land hämtar paketet efter importtullen. Huaya namnger varken den transportören eller dess nummer, inte ens när den vidarebefordrar en amerikansk transportörs skanningar (ibland ända till `Delivered`); bara en linje via DHL i Tyskland och en linje till Mexiko, vars DHL- och J&T Express-skanningar den kopierar, samt en svensk linje som nämner Early Bird säger vem som levererar. Fråga säljaren efter transportören och dess nummer.

### Vem kontaktar jag om ett saknat eller försenat paket med Huaya Express?

Kontakta butiken eller marknadsplatsen du handlade från: Huayas reklamationsvillkor är skrivna för avsändare, och hyytgz.com anger bara kinesiska mobilnummer (`18039073131`, `19927659392`, `15659593733`), en QQ Mail-adress (`2065332407@qq.com`) och ett klagomålsformulär, allt på kinesiska, och har ingen sida skriven för mottagare.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (startsida)](http://hyytgz.com/) – företagsnamn och logotyp, butiker den betjänar, huvudsakliga tjänster, länkarna 物流跟踪 (spårning på kinesiska och engelska, 17TRACK), kundlinje, företagets e-post, Baiyun-adress
- [Huaya Express: 欧洲双清包税小包 (Europa- och Storbritannienlinjer)](http://hyytgz.com/ywfw.php?id=21) – Storbritannienlinjer med amerikansk text som slutar med USPS; reklamationsvillkor för avsändare
- [Huaya Express: 澳大利亚专线小包 (Australienlinje)](http://hyytgz.com/ywfw.php?id=27) – Australienlinje flugen till USA för USPS; reklamationsvillkor för avsändare
- [Huaya Express: 投诉建议 (klagomål och förslag)](http://hyytgz.com/message.php) – formulärets fält
- [Huaya Express: 关于我们 (om oss)](http://hyytgz.com/about.php) – inget innehåll
- [Huaya Express: 服务网点 (kontor)](http://hyytgz.com/outlets.php) – inget innehåll
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – engelskt företagsnamn, spårningsadress och länkar, HYYT-format, skanningstexter och betydelser (den amerikanska transportörens ända till `Delivered`, den levererande transportörens rad före inlämningsstället), Pekingklocka (lokal klocka för DHL:s kopierade skanningar och den amerikanska transportörens skanningar i en amerikansk ort, Mexico City-tid för J&T Express kopierade skanningar), rader daterade efter en kontroll, svar vid okänt nummer, sökning på referens, ingen levererande transportör namngiven, vad Peek visar
:::
