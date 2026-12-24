---
title: SPX Express Brazilië volgen: Shopee-orders en statussen
description: Volg een SPX Express (Shopee Xpress)-pakket in Brazilië: BR-nummers, Portugese statussen, 3 bezorgpogingen, Agência Shopee en Shopee-terugbetalingen.
slug: spx-br-pakket-volgen
published: 2026-11-29
updated: 2026-12-25
---

SPX Express (Shopee Xpress) is het eigen logistieke netwerk van Shopee in Brazilië, dat Entrega Padrão-bestellingen aan je deur bezorgt (tot 3 pogingen) of bij een Agência Shopee-afhaalpunt (7 werkdagen bewaard). Volg je `BR`-trackingnummer in de Shopee-app ("Eu" > "Minhas Compras" > "Status de Envio"), op spx.com.br, of door het in het vak hierboven te plakken.

## SPX Express trackingnummer: waar je het vindt

Ga in de Shopee-app naar "Eu" (Ik) > "Minhas Compras" (Mijn aankopen), kies de bestelling onder "A Caminho" (Onderweg; sommige Shopee-artikelen noemen het "A Receber", Te ontvangen) en tik vervolgens op "Status de Envio" (verzendstatus) voor elke update. Shopee voegt het trackingnummer daar automatisch toe zodra het bestaat, samen met de verwachte bezorgdatum.

Dit zijn de vormen die Peek kent (cijfers verzonnen):

| Vorm | Wat het is |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 cijfers en een laatste cijfer. |
| `BR482910573649X` | SPX Express: `BR`, 12 cijfers en een laatste letter. |
| `BR482910573649XSPXLM48291057` | SPX Express: zo'n nummer gevolgd door `SPXLM` en 8 cijfers, zoals op een marktplaatslabel. |
| `EA482910576BR` | Twee letters, negen cijfers en `BR`: een code van [Correios](carrier:correios-br), niet van SPX. |

Het bestelnummer ("ID do pedido") is geen trackingnummer, maar Shopee kan erom vragen wanneer je contact opneemt met de klantenservice.

Niet elke Shopee-bestelling gaat via SPX. Shopee noemt Entrega Padrão (Shopee Xpress), Entrega Correios, waarvan de code ook werkt op de site van Correios, en Entrega do Vendedor, waarbij de verkoper zelf bezorgt en de status bijwerkt. Voor bestellingen uit het buitenland noemt Shopee Correios, met een lokaal trackingnummer in de app, of zijn partner Anjun Courier. Toch bevat de eigen tracking van SPX ook regels voor sommige pakketten uit het buitenland (zie hieronder).

## Wat de trackingstatussen van SPX betekenen

SPX schrijft zijn tracking in het Portugees; sommige regels eindigen met de plaats na een dubbele punt.

| Regel van SPX | Wat dit voor jou betekent | Peek toont |
| --- | --- | --- |
| `Pedido em preparação` | "Bestelling in voorbereiding": de verkoper maakt het pakket klaar. | "Label created" |
| `Pedido postado …` | "Bestelling afgegeven": de verkoper liet het achter bij een afgiftepunt (spx.com.br voegt de plaats toe); SPX haalt het daar op. | "Received by carrier" |
| `Seu pedido foi coletado` | "Je bestelling is opgehaald": SPX heeft het pakket. | "Received by carrier" |
| `Seu pedido chegou ao centro logístico: …` | Aangekomen bij een logistiek centrum. | "In transit" |
| `Seu pedido saiu do centro logístico: …` | Vertrokken uit een logistiek centrum. | "In transit" |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Wordt gesorteerd; SPX zegt binnen 1 dag nieuwe updates te verwachten. | "In transit" |
| `Pedido em trânsito` | Onderweg tussen centra. Tussen staten of ver uiteenliggende steden, zegt Shopee, zit het pakket dagen in de transportvrachtwagen en komt de volgende regel pas zodra het wordt gelost en gescand in het distributiecentrum van jouw staat. | "In transit" |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Onderweg voor bezorging naar jouw adres, binnen de komende uren. | "Out for delivery" |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | De bezorging kon die dag niet worden voltooid; SPX zegt zo snel mogelijk opnieuw op jouw adres te proberen. Zie de pogingen hieronder. | "Delivery attempted" |
| `Pedido entregue` | Bezorgd. | "Delivered" |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Gaat terug naar de verkoper; de langere regel voegt alleen "even geduld" toe. | Onderweg terug naar de afzender |
| `Pedido devolvido` | Teruggestuurd naar de verkoper. | "Returned to sender" |
| `Pedido descartado` | Na een mislukte bezorging is het pakket afgevoerd: het werd noch bezorgd noch teruggestuurd naar de verkoper. Vraag Shopee ernaar. | "Needs attention" |

Sommige pakketten krijgen in plaats daarvan regels van de eigen bezorgvloot van SPX, beginnend met `Seu pacote`, waaronder `Seu pacote foi recebido pelo centro de triagem` (bij een sorteercentrum), `Seu pacote foi recebido pelo centro de distribuição` (bij het centrum dat bij jou bezorgt), `Seu pacote está sendo entregue pelo entregador` (onderweg voor bezorging met eerst zijn hub; op zichzelf, verstuurd op de dag dat de bestelling is aangemaakt, geldt het als onderweg) en `Seu pacote foi entregue` (bezorgd). Peek toont hiervoor dezelfde fasen, zoals "Out for delivery".

**Pakketten uit het buitenland.** Regels die beginnen met `[China]` zijn scans in China, zoals `[China]O pedido foi liberado na alfândega de exportação` (vrijgegeven door de uitvoerdouane). Daarna volgen `Pedido chegou no Brasil` (in Brazilië aangekomen), `Pedido está na alfândega de importação` (bij de Braziliaanse invoerdouane), `Pedido em inspeção na alfândega de importação` (in controle) en `Import Customs Cleared`, in het Engels: de douane heeft het vrijgegeven. Peek toont "At customs" voor de twee douaneregels en daarna weer "In transit" na `Import Customs Cleared`.

Eén regel is slecht nieuws: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. De douane heeft de invoer geweigerd en het pakket wordt teruggestuurd of in beslag genomen; Peek toont "Needs attention". Vraag Shopee: terugbetalingen voor buitenlandse bestellingen volgen de gebruikelijke stappen (hieronder).

## SPX-bezorging: pogingen, het trefwoord en Agência Shopee

**Tijdstip.** Noch jij noch de verkoper kan een bezorgdatum of tijdstip inplannen. Shopee geeft 1 tot 25 werkdagen op voor bestellingen bij verkopers in Brazilië, gerekend vanaf ophalen, en doorgaans 30 tot 50 kalenderdagen voor internationale bestellingen. Op de bestelpagina staat je verwachte datum.

**Pogingen.** De bezorgpartners van Shopee doen 3 pogingen voordat de bestelling teruggaat naar de verkoper, en een mislukte bezorging wordt automatisch terugbetaald. Het adres kan slechts één keer worden gewijzigd, vóór de betaling is bevestigd. Daarna is het advies van Shopee om de pogingen te laten aflopen en de terugbetaling te ontvangen.

**Het trefwoord (palavra-chave).** Sommige bestellingen krijgen een willekeurig wachtwoord dat je aan de deur aan de chauffeur vertelt; alleen iemand die het kent mag het pakket aannemen. Het staat op de bestelpagina en in de e-mail en melding van Shopee. Ben je niet thuis, geef het dan aan iemand die je vertrouwt, zoals een buur of de portier (porteiro) van je gebouw. Geef het nooit voordat je het pakket in handen hebt, en weiger een bezorging op een andere naam of een ander adres.

**Afhalen bij Agência Shopee ("Retire Fácil").** Waar dit wordt aangeboden, kies je het bij het afrekenen onder "Opção de Envio" (verzendoptie) > "Ver mais" (meer zien) > "Retire Fácil" (makkelijk afhalen); je kunt later niet meer wisselen naar thuisbezorging. Zodra het pakket aankomt, stuurt Shopee een pincode via WhatsApp, e-mail of in de app, waar op de bestelpagina ook de uiterste afhaaldag staat. Toon de pincode en het trackingnummer aan de balie; iedereen met beide gegevens kan het voor je ophalen. Je hebt 7 werkdagen, daarna neemt SPX het pakket weer mee terug. Als een afhaalpunt tijdelijk niet beschikbaar is, kan Shopee het in plaats daarvan op je standaardadres bezorgen. [De kaart van SPX](https://spx.com.br/service-point) vindt afhaalpunten: kies "Retirar um pacote" (een pakket ophalen).

## Pakketten uit het buitenland: Remessa Conforme en belastingen

Receita Federal vermeldt Shopee onder de webwinkels die zijn gecertificeerd in het programma Remessa Conforme (PRC). Bij een gecertificeerde winkel betaal je invoerrechten en ICMS bij het afrekenen. Controleer of de belastingen op het afrekenscherm staan: staan ze er niet, dan zegt Receita dat ze bij aankomst van het pakket worden geheven en dat je het verlaagde tarief verliest.

De tarieven op de pagina van Receita (bijgewerkt op 12 juni 2026):

- **Invoerrecht** bij een gecertificeerde winkel, voor een pakket aan een particulier, op aangiften geregistreerd vanaf 12 mei 2026: 0% tot US$50 douanewaarde (goederen, vracht en verzekering); boven US$50 geldt 60%, met het equivalent van US$30 in mindering gebracht op het invoerrecht.
- **ICMS**, de staatsbelasting: momenteel 17% tot 20% afhankelijk van de staat, gecertificeerde winkel of niet.

Shopee zegt dat een onregelmatig CPF (belastingnummer) een internationale aankoop kan blokkeren en dat invoerbelastingen niet worden terugbetaald. Als de douane een bestelling vasthoudt die Anjun Courier bezorgt, vraagt Shopee om een betaal- en prijsbewijs, een kopie van een identiteitsbewijs en het waardeformulier van Receita (RCV). Kijk voor een Correios-pakket of er iets openstaat op de tracker van Correios; zie [Correios Brazilië](carrier:correios-br). Receita stuurt geen betaalstroken (boletos), belt niet en mailt niet om deze belastingen te innen.

## SPX-pakket werkt niet bij, is te laat of niet ontvangen

**Dagenlang geen update.** Shopee zegt dat dit gebruikelijk is: de tracking verandert pas wanneer het pakket bij een nieuw centrum wordt gescand, zodat lange ritten tussen staten, weekenden en wachtrijen op hubs het stil laten staan. Een route die van je weg lijkt te gaan hoort ook bij de planning. Meestal verschijnen er meerdere stappen tegelijk wanneer het pakket voor bezorging vertrekt. Zie [tracking die niet bijwerkt](guide:tracking-not-updating) (in het Engels).

**Nummer werkt niet.** Het pakket is mogelijk nog niet opgehaald, of het nummer is fout of staat nog niet in het systeem. Vraag de verkoper via de chat van Shopee; Shopee zegt dat dit niet betekent dat het pakket kwijt is.

**Te laat.** Wacht tot de verwachte datum is verstreken. Vanaf dan kun je om terugbetaling vragen: "Eu" > "A Caminho" > de bestelling > "Pedido de Reembolso" (verzoek om terugbetaling), reden "Não recebi o pedido" (Ik heb de bestelling niet ontvangen). De verkoper heeft 2 dagen om te antwoorden, anders gaat de terugbetaling vanzelf door. Shopee zegt dat de meeste vertraagde bestellingen binnen 5 dagen na de verwachte datum aankomen.

**Bezorgd, maar niet ontvangen.** Controleer bij buren, familie en de receptie of portier van je gebouw, en vraag daarna in de app om terugbetaling: voor Entrega Padrão binnen 7 dagen na bezorging. Shopee kan de vervoerder een onderzoek laten doen ("acareação"): die kan contact met je opnemen via WhatsApp of e-mail, of de chauffeur kan terugkomen. Meer in [bezorgd maar niet ontvangen](guide:delivered-not-received) (in het Engels).

**Teruggestuurd.** Na `Pedido será devolvido ao vendedor` is het pakket op weg terug. Shopee betaalt een mislukte bezorging automatisch terug; zie [retour naar afzender](guide:returned-to-sender) (in het Engels).

## Contact met SPX Express: ga via Shopee

Shopee zegt dat je niet rechtstreeks contact kunt opnemen met de vervoerder over tracking of bezorging: Shopee handelt dit af onder zijn Garantia Shopee (Shopee-garantie). Manieren om Shopee te bereiken:

- **Chat Shopee**: in de app, "Eu" > "Central de Ajuda" (Helpcentrum), scrol naar "Atendimento ao Cliente" (Klantenservice) en kies "Chat Shopee". Maandag tot en met vrijdag 8:00 tot 22:00, weekenden 8:00 tot 20:00, tijd van Brasília.
- **Aanvraagformulier**: op elk moment, vanaf de [pagina met openingstijden van de klantenservice](https://help.shopee.com.br/portal/4/article/141507). Houd het bestelnummer bij de hand.
- **Een chauffeur die zich misdroeg**, bijvoorbeeld door om extra geld te vragen: meld dit via Chat Shopee.
- **Nog niet opgelost?** Shopee Brasil staat op [consumidor.gov.br](https://www.consumidor.gov.br), het klachtenplatform van de overheid. Bedrijven beloven daar binnen 10 dagen te antwoorden. Je hebt een gov.br-account op zilver- of goudniveau nodig.

> Shopee neemt alleen contact met je op via officiële kanalen, zoals de app, geverifieerde sociale accounts of e-mails die eindigen op shopee.com. Verzendkosten worden altijd in de app betaald: een bericht waarin wordt gevraagd om ergens anders voor verzending te betalen is oplichting. Zie [nep-sms'jes over bezorging](guide:delivery-scam-texts) (in het Engels).

## Volg een SPX Express-pakket met Peek

[Peek](/) herkent SPX Express Brazil direct bij een `BR`-nummer met 12 cijfers en een laatste cijfer of letter. Ook bij een trackinglink van spx.com.br (`/track?` of `/detail/` met het nummer) herkent Peek SPX, zelfs wanneer een sms-bericht hem zonder `https://` weergeeft. De SPX-opzoekfunctie van Peek accepteert alleen `BR`-nummers, geen bestelnummers van Shopee.

Peek leest dezelfde tracking uit als spx.com.br en toont de status, de eigen regels van SPX (in het Portugees, enkele in het Engels), de plaats die SPX vermeldt voor scans in zijn centra, hubs en havens, en het bezorgtijdstip. Het toont ook enkele regels die de pagina van SPX verbergt, zoals `Seu pedido chegou ao último centro logístico` (aangekomen bij het laatste logistieke centrum) of een mislukte ophaling bij de verkoper ("Label created"). Wanneer de mislukte ophaling na `Pedido postado …` komt, vond deze plaats bij het afgiftepunt: het pakket blijft daar en Peek toont "Received by carrier", tenzij SPX meldt dat de verkoper de bestelling niet had klaargemaakt ("Label created"). Er is geen verwachte bezorgdatum, gewicht, afhaalpunt of bezorgpartner. Op een gedeelde link toont de bezorgregel alleen "Delivered", zonder de naam van degene die het pakket aannam. De bestelling, het trefwoord, de Agência-pincode en terugbetalingen blijven in de Shopee-app.

Zolang SPX het nummer nog niet kent, toont Peek "Waiting for SPX Express Brazil" en blijft controleren. Als SPX het nummer twee dagen later nog steeds niet kent en geen andere bron ervoor heeft geantwoord, meldt Peek dat, met de toevoeging dat een pakket uit het buitenland er dagen over kan doen om te verschijnen. In een Peek-account wordt het nummer daarna alleen nog 3 en 7 dagen na het toevoegen opnieuw gecontroleerd, en na 14 dagen niet meer, tenzij het pakket wordt ververst of de link ervan wordt geopend. Als het pakket nog onderweg is en er 4 dagen voorbijgaan zonder nieuwe scan, toont Peek "Get help from SPX Express Brazil", waarmee de pagina met klantenservice-uren van Shopee wordt geopend.

Terwijl je het pakket open hebt staan, of op de bezorgdag met meldingen aan, controleert Peek tot elke 10 minuten, of elke 2 minuten vanaf 6:00 uur lokale tijd op de dag waarop SPX het pakket voor bezorging scant, zolang de eigen tracker van SPX antwoordt; anders elk uur. Op de bezorgdag controleert Peek na een paar uur zonder nieuws minder vaak. Alleen via trackingdiensten elk uur, elke 3 uur na een stille dag, en tot elke 15 minuten op die dag terwijl je het open hebt of meldingen aanstaan. Na twee dagen zonder nieuws (12 uur zolang het pakket nog "Label created" of "Received by carrier" toont) controleert Peek elk uur, en elke 6 uur na zeven dagen zonder nieuws op "Label created". Staan de meldingen voor het pakket uit en heeft niemand het afgelopen uur Peek of de link van het pakket geopend, dan controleert Peek het elke 6 uur, ook als het uit voor bezorging is. Het kan je waarschuwen met "Every scan", "Important steps" of "Delivery only". Het kan geen contact opnemen met SPX of Shopee voor jou.

## Vragen over SPX Express Brazilië tracking

### Is SPX Express hetzelfde als Shopee in Brazilië?

Ja, het is het eigen officiële logistieke netwerk van Shopee in Brazilië, uitgevoerd door SPX Express Brasil Ltda. via meer dan 100 logistieke hubs en 11 distributiecentra.

### Hoe volg ik een BR-pakketnummer van SPX Express?

Open de Shopee-app ("Eu" > "Minhas Compras" > je bestelling > "Status de Envio"), voer het `BR`-trackingnummer in op spx.com.br, of plak het hierboven in Peek.

### Wat betekent "Pedido em rota de entrega para seu endereço"?

Het pakket is onderweg voor bezorging naar jouw adres, en SPX zegt dat je het binnen de komende uren kunt verwachten. Als de bestelling een bezorgtrefwoord (palavra-chave) heeft, houd dat dan klaar voor de chauffeur.

### Hoe lang doet SPX Express erover en hoeveel bezorgpogingen doet het?

Shopee geeft 1 tot 25 werkdagen vanaf ophalen op voor bestellingen binnen Brazilië en doorgaans 30 tot 50 kalenderdagen voor internationale bestellingen. Partners doen 3 bezorgpogingen voordat het pakket teruggaat voor automatische terugbetaling; Agência Shopee-afhaalpunten bewaren pakketten 7 werkdagen.

### Kan ik rechtstreeks contact opnemen met SPX Express Brazilië?

Shopee zegt van niet: het handelt alle tracking, bezorgproblemen en terugbetalingen af via Chat Shopee (maandag tot en met vrijdag 8:00 tot 22:00, weekenden 8:00 tot 20:00 tijd van Brasília) of het aanvraagformulier van de klantenservice.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – geïntegreerde logistiek van Shopee in Brazilië, hubs en distributiecentra, trackingvak, Agência Shopee-zoeker, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – tracking in de Shopee-app
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – kaart van afhaalpunten, "Retirar um pacote"
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – eigen officiële logistiek van Shopee in Brazilië
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – naam, ophalen, distributiecentrum, partners
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – bezorgsoorten, tracking in de app, geen rechtstreeks contact met vervoerder, 3 pogingen
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios-codes
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – trackingnummer automatisch gedeeld
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – verwachte datum, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – bestelnummer
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – bezorging door verkoper en trackinglink
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios voor bestellingen uit het buitenland
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios of Anjun Courier, documenten, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 tot 25 werkdagen, 30 tot 50 dagen
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – geen planning, pogingen, automatische terugbetaling
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – adreswijzigingen
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – trefwoord, 3 pogingen, terugbetaling
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – iemand die je vertrouwt
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – verkeerde bezorging weigeren
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, meldingen, pincode, termijn
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – pincode en trackingnummer, 7 werkdagen, SPX neemt het terug, niet omzetten, omleiding
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – geen dagelijkse updates, dagen in de transportvrachtwagen tussen staten, 5 dagen na verwachte datum
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – routewijzigingen
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – redenen, vraag de verkoper
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – stappen voor terugbetaling, 2 dagen voor de verkoper
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – controles, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dagen na bezorging
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, openingstijden
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – openingstijden, aanvraagformulier
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – chauffeur melden
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – officiële kanalen, verzendkosten in de app betaald
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – onregelmatig CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – zelfde terugbetalingsstappen, invoerbelastingen niet terugbetaald
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – tarieven vanaf 12 mei 2026, ICMS, betaling, oplichting
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – belastingen bij afrekenen
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee gecertificeerd
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dagen, gov.br-accountniveau
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – statusregels van SPX, nummervormen, links, wat Peek toont
:::
