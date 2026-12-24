---
title: SPX Express Brasilien spårning: Shopee-ordrar och statusar
description: Spåra ett SPX Express (Shopee Xpress)-paket i Brasilien: BR-nummer, portugisiska statusar, 3 leveransförsök, Agência Shopee och återbetalning.
slug: spx-express-brazil-spara-paket
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) är Shopees eget logistiknätverk i Brasilien som levererar Entrega Padrão-beställningar till din dörr (upp till 3 försök) eller till ett Agência Shopee-ombud (ligger kvar i 7 arbetsdagar). Spåra ditt `BR`-spårningsnummer i Shopee-appen ("Eu" > "Minhas Compras" > "Status de Envio"), på spx.com.br eller genom att klistra in det i fältet ovan.

## SPX Express spårningsnummer: var du hittar det

I Shopee-appen går du till "Eu" (Jag) > "Minhas Compras" (Mina köp), väljer beställningen under "A Caminho" (På väg; vissa Shopee-artiklar kallar det "A Receber", Att ta emot) och trycker sedan på "Status de Envio" (leveransstatus) för varje uppdatering. Shopee lägger till spårningsnumret där automatiskt så snart det finns, tillsammans med beräknat leveransdatum.

Det här är formaten som Peek känner igen (påhittade siffror):

| Format | Vad det är |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 siffror och en sista siffra. |
| `BR482910573649X` | SPX Express: `BR`, 12 siffror och en sista bokstav. |
| `BR482910573649XSPXLM48291057` | SPX Express: ett sådant nummer följt av `SPXLM` och 8 siffror, som på en marknadsplatsetikett. |
| `EA482910576BR` | Två bokstäver, nio siffror och `BR`: en [Correios](carrier:correios-br)-kod, inte SPX:s. |

Order-ID:t ("ID do pedido") är inget spårningsnummer, men Shopee kan fråga efter det när du kontaktar kundtjänst.

Inte varje Shopee-beställning går med SPX. Shopee listar Entrega Padrão (Shopee Xpress), Entrega Correios, vars kod även fungerar på Correios webbplats, och Entrega do Vendedor, där säljaren levererar och uppdaterar statusen själv. För beställningar från utlandet anger Shopee Correios, med ett lokalt spårningsnummer i appen, eller sin partner Anjun Courier. Ändå innehåller SPX:s egen spårning rader för vissa paket från utlandet (nedan).

## Vad SPX:s spårningsstatusar betyder

SPX skriver sin spårning på portugisiska; vissa rader slutar med platsen efter ett kolon.

| Rad från SPX | Vad det betyder för dig | Peek visar |
| --- | --- | --- |
| `Pedido em preparação` | "Beställningen förbereds": säljaren gör den i ordning. | "Label created" |
| `Pedido postado …` | "Beställningen inlämnad": säljaren lämnade den på ett inlämningsställe (spx.com.br lägger till orten); SPX hämtar den därifrån. | "Received by carrier" |
| `Seu pedido foi coletado` | "Din beställning har hämtats": SPX har den. | "Received by carrier" |
| `Seu pedido chegou ao centro logístico: …` | Den nådde ett logistikcenter. | "In transit" |
| `Seu pedido saiu do centro logístico: …` | Den lämnade ett logistikcenter. | "In transit" |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Den sorteras; SPX säger att nya uppdateringar kan väntas inom 1 dag. | "In transit" |
| `Pedido em trânsito` | På väg mellan center. Mellan delstater eller avlägsna städer, säger Shopee, tillbringar paketet dagar i transportlastbilen, och nästa rad kommer först när det lastas av och skannas på distributionscentret i din delstat. | "In transit" |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Ute för leverans till din adress inom de närmaste timmarna. | "Out for delivery" |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Leveransen kunde inte slutföras den dagen; SPX säger att de försöker igen på din adress så snart de kan. Se leveransförsöken nedan. | "Delivery attempted" |
| `Pedido entregue` | Levererat. | "Delivered" |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Det är på väg tillbaka till säljaren; den längre raden lägger bara till "vänligen vänta". | På väg tillbaka till avsändaren |
| `Pedido devolvido` | Returnerat till säljaren. | "Returned to sender" |
| `Pedido descartado` | Efter en misslyckad leverans kasserades paketet: det varken levererades eller returnerades till säljaren. Fråga Shopee om det. | "Needs attention" |

Vissa paket får i stället rader från SPX:s egen leveransflotta som börjar med `Seu pacote`, bland annat `Seu pacote foi recebido pelo centro de triagem` (på ett sorteringscenter), `Seu pacote foi recebido pelo centro de distribuição` (på centret som levererar till dig), `Seu pacote está sendo entregue pelo entregador` (ute för leverans med sin hubb först; ensamt, skickat samma dag beställningen skapas, tolkas det som på väg) och `Seu pacote foi entregue` (levererat). Peek visar samma steg för dem, till exempel "Out for delivery".

**Paket från utlandet.** Rader som börjar med `[China]` är skanningar i Kina, till exempel `[China]O pedido foi liberado na alfândega de exportação` (klarerade exporttullen). Därefter kommer `Pedido chegou no Brasil` (framme i Brasilien), `Pedido está na alfândega de importação` (i brasiliansk importtull), `Pedido em inspeção na alfândega de importação` (under kontroll) och `Import Customs Cleared`, på engelska: tullen frigav det. Peek visar "At customs" för de två tullraderna och sedan "In transit" igen efter `Import Customs Cleared`.

En rad är dåliga nyheter: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Tullen nekade importen och paketet kommer att returneras eller beslagtas; Peek visar "Needs attention". Fråga Shopee: återbetalningar för beställningar från utlandet följer de vanliga stegen (nedan).

## SPX-leverans: försök, nyckelordet och Agência Shopee

**Tidsåtgång.** Varken du eller säljaren kan boka leveransdatum eller tid. Shopee anger 1 till 25 arbetsdagar för beställningar från säljare i Brasilien, räknat från upphämtning, och vanligtvis 30 till 50 kalenderdagar för internationella beställningar. Ordersidan visar ditt beräknade datum.

**Leveransförsök.** Shopees leveranspartners gör 3 försök innan beställningen går tillbaka till säljaren, och en misslyckad leverans återbetalas automatiskt. Adressen kan bara ändras en gång innan betalningen har bekräftats. Efter det är Shopees svar att låta försöken löpa ut och ta återbetalningen.

**Nyckelordet (palavra-chave).** Vissa beställningar får ett slumpmässigt lösenord som du säger till föraren vid dörren; bara någon som kan det får ta emot paketet. Det står på ordersidan samt i Shopees mejl och avisering. Om du inte är hemma kan du ge det till någon du litar på, till exempel en granne eller husets porteiro (portvakt). Lämna aldrig ut det innan du har paketet i handen, och neka en leverans som står på ett annat namn eller en annan adress.

**Hämtning hos Agência Shopee ("Retire Fácil").** Där det erbjuds väljer du det i kassan under "Opção de Envio" (leveransalternativ) > "Ver mais" (se mer) > "Retire Fácil" (enkel hämtning); du kan inte byta till hemleverans senare. När paketet anländer skickar Shopee en PIN-kod via WhatsApp, mejl eller i appen, där ordersidan även visar sista hämtdag. Visa PIN-koden och spårningsnumret vid disken; vem som helst med båda kan hämta åt dig. Du har 7 arbetsdagar på dig, sedan tar SPX tillbaka paketet. Om ett ombud tillfälligt inte är tillgängligt kan Shopee i stället leverera till din standardadress. [SPX:s karta](https://spx.com.br/service-point) hittar ombud: välj "Retirar um pacote" (hämta ett paket).

## Paket från utlandet: Remessa Conforme och skatter

Receita Federal listar Shopee bland de butiker som är certifierade i programmet Remessa Conforme (PRC). Hos en certifierad butik betalas importtull och ICMS i kassan. Kontrollera att skatterna syns på kassaskärmen: om de inte gör det säger Receita att de debiteras när paketet anländer och du förlorar den lägre tullsatsen.

Satserna på Receitas sida (uppdaterad 12 juni 2026):

- **Importtull** hos en certifierad butik, för ett paket till en privatperson, på deklarationer registrerade från 12 maj 2026: 0 % upp till US$50 i tullvärde (varor, frakt och försäkring); över US$50 gäller 60 %, med motsvarande US$30 avdraget från tullen.
- **ICMS**, delstatsskatten: för närvarande 17 % till 20 % beroende på delstat, oavsett om butiken är certifierad eller inte.

Shopee säger att ett oregelbundet CPF (skattenummer) kan blockera ett internationellt köp och att importskatter inte återbetalas. Om tullen håller kvar en beställning som Anjun Courier levererar ber Shopee om betalnings- och prisbevis, en kopia av en id-handling samt Receitas värdeformulär (RCV). För ett Correios-paket kontrollerar du om något väntar i Correios spårning; se [Correios Brazil](carrier:correios-br). Receita skickar inte ut betalningsavier (boletos), ringer inte och mejlar inte för att driva in dessa skatter.

## SPX-paket som inte uppdateras, är sent eller inte mottaget

**Inga uppdateringar på flera dagar.** Shopee säger att det är vanligt: spårningen ändras bara när paketet skannas på ett nytt center, så långa transporter mellan delstater, helger och köer på hubbar gör att den står stilla. En rutt som verkar röra sig bort från dig ingår också i planen. Vanligtvis dyker flera steg upp på en gång när paketet går ut för leverans. Se [spårning som inte uppdateras](guide:tracking-not-updating).

**Numret fungerar inte.** Paketet kanske inte har hämtats ännu, eller så är numret felaktigt eller inte i systemet ännu. Fråga säljaren i Shopees chatt; Shopee säger att det inte betyder att paketet är försvunnet.

**Försenat.** Vänta tills det beräknade datumet har passerat. Därefter kan du begära återbetalning: "Eu" > "A Caminho" > beställningen > "Pedido de Reembolso" (begäran om återbetalning), orsak "Não recebi o pedido" (Jag fick inte beställningen). Säljaren har 2 dagar på sig att svara, annars går återbetalningen igenom automatiskt. Shopee säger att de flesta försenade beställningar kommer fram inom 5 dagar efter det beräknade datumet.

**Levererat men inte mottaget.** Kontrollera med grannar, familj och husets reception eller porteiro, och begär sedan återbetalning i appen: för Entrega Padrão inom 7 dagar från leverans. Shopee kan låta transportören utreda ("acareação"): de kan kontakta dig via WhatsApp eller mejl, eller så kan föraren komma tillbaka. Mer i [levererat men inte mottaget](guide:delivered-not-received).

**Returnerat.** Efter `Pedido será devolvido ao vendedor` är paketet på väg tillbaka. Shopee återbetalar en misslyckad leverans automatiskt; se [returnerat till avsändaren](guide:returned-to-sender).

## Kontakt med SPX Express: gå via Shopee

Shopee säger att du inte kan kontakta transportören direkt om spårning eller leverans: Shopee sköter det inom Garantia Shopee (Shopee-garantin). Så når du Shopee:

- **Chat Shopee**: i appen, "Eu" > "Central de Ajuda" (Hjälpcenter), skrolla till "Atendimento ao Cliente" (Kundtjänst) och välj "Chat Shopee". Måndag till fredag 8:00 till 22:00, helger 8:00 till 20:00, Brasília-tid.
- **Förfrågningsformulär**: när som helst via [sidan med kundtjänstens öppettider](https://help.shopee.com.br/portal/4/article/141507). Ha order-ID:t redo.
- **En förare som betedde sig illa**, till exempel bad om extra pengar: rapportera det via Chat Shopee.
- **Fortfarande olöst?** Shopee Brasil finns på [consumidor.gov.br](https://www.consumidor.gov.br), statens klagomålsplattform. Företag där förbinder sig att svara inom 10 dagar. Du behöver ett gov.br-konto på silver- eller guldnivå.

> Shopee kontaktar dig endast via officiella kanaler, som appen, verifierade sociala konton eller mejl som slutar på shopee.com. Frakt betalas alltid i appen: ett meddelande som ber dig betala frakt någon annanstans är en bluff. Se [bluff-sms om leveranser](guide:delivery-scam-texts).

## Spåra ett SPX Express-paket med Peek

[Peek](/) anger SPX Express Brazil direkt för ett `BR`-nummer med 12 siffror och en sista siffra eller bokstav. En spårningslänk från spx.com.br (`/track?` eller `/detail/` med numret) anger också SPX, även när ett sms skriver ut den utan `https://`. Peeks SPX-sökning tar bara `BR`-nummer, inte Shopee-order-ID:n.

Peek läser samma spårning som spx.com.br och visar statusen, SPX:s egna rader (på portugisiska, några på engelska), platsen som SPX anger för skanningar vid sina center, hubbar och hamnar samt leveranstiden. Det visar också vissa rader som SPX:s sida döljer, såsom `Seu pedido chegou ao último centro logístico` (nådde det sista logistikcentret) eller en misslyckad upphämtning hos säljaren ("Label created"). När den misslyckade upphämtningen kommer efter `Pedido postado …` skedde den på inlämningsstället: paketet stannar kvar där och Peek visar "Received by carrier", om inte SPX anger att säljaren inte hade förberett beställningen ("Label created"). Det finns inget beräknat leveransdatum, ingen vikt, inget utlämningsställe och ingen levererande partner. På en delad länk visar leveransraden bara "Delivered", utan namnet på den som tog emot paketet. Beställningen, nyckelordet, Agência-PIN-koden och återbetalningar stannar i Shopee-appen.

Så länge SPX inte känner till numret ännu visar Peek "Waiting for SPX Express Brazil" och fortsätter kontrollera. Om SPX fortfarande inte känner till det två dagar senare och inget annat har svarat på det, meddelar Peek detta och tillägger att det kan dröja flera dagar innan ett paket från utlandet dyker upp. På ett Peek-konto kontrolleras numret därefter på nytt bara 3 och 7 dagar efter att det lades till, och efter 14 dagar kontrolleras det inte längre, såvida inte paketet uppdateras manuellt eller dess länk öppnas. Om paketet fortfarande är på väg och det går 4 dagar utan ny skanning visar Peek "Get help from SPX Express Brazil", som öppnar sidan med Shopees kundtjänsttider.

Medan du har paketet öppet, eller på leveransdagen med aviseringar på, kontrollerar Peek upp till var 10:e minut, eller varannan minut från 6:00 lokal tid den dag SPX skannar paketet som ute för leverans, medan SPX:s egen spårning svarar; annars varje timme. På leveransdagen kontrollerar Peek mer sällan efter några timmar utan nyheter. Enbart via spårningstjänster: varje timme, var 3:e timme efter en tyst dag och upp till var 15:e minut den dagen medan du har paketet öppet eller aviseringar är på. Efter två dagar utan nyheter (12 timmar medan paketet fortfarande visar "Label created" eller "Received by carrier") kontrollerar Peek varje timme, och var 6:e timme efter sju dagar utan nyheter på "Label created". När paketets aviseringar är avstängda och ingen har öppnat Peek eller paketets länk den senaste timmen, kontrollerar Peek det var 6:e timme, även när det är ute för leverans. Det kan avisera dig med "Every scan", "Important steps" eller "Delivery only". Det kan inte kontakta SPX eller Shopee åt dig.

## Frågor om SPX Express Brazil-spårning

### Är SPX Express samma sak som Shopee i Brasilien?

Ja, det är Shopees eget officiella logistiknätverk i Brasilien som drivs av SPX Express Brasil Ltda. via över 100 logistikhubbar och 11 distributionscenter.

### Hur spårar jag ett SPX Express BR-paketnummer?

Öppna Shopee-appen ("Eu" > "Minhas Compras" > din beställning > "Status de Envio"), ange `BR`-spårningsnumret på spx.com.br eller klistra in det i Peek ovan.

### Vad betyder "Pedido em rota de entrega para seu endereço"?

Paketet är ute för leverans till din adress och SPX anger att du kan vänta dig det inom de närmaste timmarna. Om beställningen har ett leveransnyckelord (palavra-chave), ha det redo till föraren.

### Hur lång tid tar SPX Express och hur många försök gör de?

Shopee anger 1 till 25 arbetsdagar från upphämtning för beställningar inom Brasilien och vanligtvis 30 till 50 kalenderdagar för internationella beställningar. Partners gör 3 leveransförsök innan paketet returneras för automatisk återbetalning; Agência Shopee-ombud håller paket i 7 arbetsdagar.

### Kan jag kontakta SPX Express Brazil direkt?

Shopee säger nej: de hanterar all spårning, leveransproblem och återbetalningar via Chat Shopee (måndag till fredag 8:00 till 22:00, helger 8:00 till 20:00 Brasília-tid) eller kundtjänstens förfrågningsformulär.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – Shopees integrerade logistik i Brasilien, hubbar och distributionscenter, spårningsfält, Agência Shopee-sökare, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – spårning i Shopee-appen
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – ombudskarta, "Retirar um pacote"
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – Shopees egen officiella logistik i Brasilien
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – namn, upphämtning, distributionscenter, partners
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – leveranstyper, spårning i appen, ingen direkt transportörskontakt, 3 försök
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios-koder
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – spårningsnummer delas automatiskt
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – beräknat datum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – order-ID
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – säljarleverans och spårningslänk
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios för utlandsbeställningar
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios eller Anjun Courier, dokument, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 till 25 arbetsdagar, 30 till 50 dagar
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – ingen bokning, försök, automatisk återbetalning
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – adressändringar
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – nyckelord, 3 försök, återbetalning
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – någon du litar på
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – neka felaktig leverans
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, aviseringar, PIN, tidsfrist
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN och spårningsnummer, 7 arbetsdagar, SPX tar tillbaka det, inget byte, omdirigering
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – inga dagliga uppdateringar, dagar i transportlastbilen mellan delstater, 5 dagar efter beräknat datum
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – ruttändringar
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – orsaker, fråga säljaren
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – steg för återbetalning, 2 dagar för säljaren
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – kontroller, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dagar efter leverans
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, öppettider
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – öppettider, förfrågningsformulär
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – rapportera en förare
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – officiella kanaler, frakt betalas i appen
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – oregelbundet CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – samma steg för återbetalning, importskatter återbetalas inte
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – satser från 12 maj 2026, ICMS, betalning, bluffar
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – skatter i kassan
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee certifierad
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dagar, gov.br-kontonivå
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX:s statusrader, nummerformat, länkar, vad Peek visar
:::
