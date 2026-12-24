---
title: SPX Express Brasilien sporing: Shopee-ordrer og statusser
description: Spor en SPX Express (Shopee Xpress)-pakke i Brasilien: BR-numre, portugisiske statusser, 3 leveringsforsøg, Agência Shopee og Shopee-refusioner.
slug: spx-express-brazil-sporing
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) er Shopees eget logistiknetværk i Brasilien, som leverer Entrega Padrão-ordrer til din dør (op til 3 forsøg) eller til et Agência Shopee-afhentningssted (opbevares i 7 hverdage). Spor dit `BR`-sporingsnummer i Shopee-appen ("Eu" > "Minhas Compras" > "Status de Envio"), på spx.com.br eller ved at indsætte det i feltet ovenfor.

## SPX Express sporingsnummer: hvor du finder det

I Shopee-appen skal du gå til "Eu" (Mig) > "Minhas Compras" (Mine køb), vælge ordren under "A Caminho" (På vej; nogle Shopee-artikler kalder det "A Receber", Til modtagelse) og derefter trykke på "Status de Envio" (forsendelsesstatus) for hver opdatering. Shopee tilføjer automatisk sporingsnummeret der, så snart det findes, sammen med den forventede leveringsdato.

Her er de formater, Peek kender (opdigtede cifre):

| Format | Hvad det er |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 cifre og et afsluttende ciffer. |
| `BR482910573649X` | SPX Express: `BR`, 12 cifre og et afsluttende bogstav. |
| `BR482910573649XSPXLM48291057` | SPX Express: et sådant nummer efterfulgt af `SPXLM` og 8 cifre, som på en markedspladsetiket. |
| `EA482910576BR` | To bogstaver, ni cifre og `BR`: en [Correios](carrier:correios-br)-kode, ikke SPX's. |

Ordre-ID'et ("ID do pedido") er ikke et sporingsnummer, men Shopee kan bede om det, når du kontakter kundeservice.

Ikke alle Shopee-ordrer sendes med SPX. Shopee nævner Entrega Padrão (Shopee Xpress), Entrega Correios, hvis kode også virker på Correios' hjemmeside, og Entrega do Vendedor, hvor sælgeren selv leverer og opdaterer statussen. For ordrer fra udlandet nævner Shopee Correios, med et lokalt sporingsnummer i appen, eller sin partner Anjun Courier. Alligevel har SPX's egen sporing linjer for nogle pakker fra udlandet (nedenfor).

## Hvad SPX's sporingsstatusser betyder

SPX skriver sin sporing på portugisisk; nogle linjer slutter med stedet efter et kolon.

| Linje fra SPX | Hvad det betyder for dig | Peek viser |
| --- | --- | --- |
| `Pedido em preparação` | "Ordre under forberedelse": sælgeren gør den klar. | "Label created" |
| `Pedido postado …` | "Ordre indleveret": sælgeren afleverede den på et indleveringssted (spx.com.br tilføjer byen); SPX afhenter den derfra. | "Received by carrier" |
| `Seu pedido foi coletado` | "Din ordre er afhentet": SPX har den. | "Received by carrier" |
| `Seu pedido chegou ao centro logístico: …` | Den er ankommet til et logistikcenter. | "In transit" |
| `Seu pedido saiu do centro logístico: …` | Den har forladt et logistikcenter. | "In transit" |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Den sorteres; SPX siger, at der kan forventes nye opdateringer inden for 1 dag. | "In transit" |
| `Pedido em trânsito` | På vej mellem centre. Mellem delstater eller fjerne byer, siger Shopee, tilbringer pakken dage i transportlastbilen, og næste linje kommer først, når den læsses af og scannes på distributionscentret i din delstat. | "In transit" |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Ude til levering til din adresse i løbet af de næste par timer. | "Out for delivery" |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Leveringen kunne ikke gennemføres den dag; SPX siger, at de vil forsøge igen på din adresse så snart de kan. Se leveringsforsøgene nedenfor. | "Delivery attempted" |
| `Pedido entregue` | Leveret. | "Delivered" |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Den er på vej tilbage til sælgeren; den længere linje tilføjer blot "vent venligst". | På vej tilbage til afsenderen |
| `Pedido devolvido` | Returneret til sælgeren. | "Returned to sender" |
| `Pedido descartado` | Efter en mislykket levering blev pakken bortskaffet: den blev hverken leveret eller returneret til sælgeren. Spørg Shopee om det. | "Needs attention" |

Nogle pakker får i stedet linjer fra SPX's egen leveringsflåde, der starter med `Seu pacote`, herunder `Seu pacote foi recebido pelo centro de triagem` (på et sorteringscenter), `Seu pacote foi recebido pelo centro de distribuição` (på det center, der leverer til dig), `Seu pacote está sendo entregue pelo entregador` (ude til levering med sin hub først; alene, sendt samme dag ordren oprettes, tolkes den som undervejs) og `Seu pacote foi entregue` (leveret). Peek viser de samme trin for dem, såsom "Out for delivery".

**Pakker fra udlandet.** Linjer, der starter med `[China]`, er scanninger i Kina, som `[China]O pedido foi liberado na alfândega de exportação` (klarerede eksporttolden). Derefter følger `Pedido chegou no Brasil` (ankommet til Brasilien), `Pedido está na alfândega de importação` (i brasiliansk importtold), `Pedido em inspeção na alfândega de importação` (under kontrol) og `Import Customs Cleared`, på engelsk: tolden frigav den. Peek viser "At customs" for de to toldlinjer og derefter "In transit" igen efter `Import Customs Cleared`.

Én linje er dårligt nyt: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Tolden afviste importen, og pakken vil blive returneret eller beslaglagt; Peek viser "Needs attention". Spørg Shopee: refusioner for ordrer fra udlandet følger de sædvanlige trin (nedenfor).

## SPX-levering: forsøg, kodeordet og Agência Shopee

**Leveringstid.** Hverken du eller sælgeren kan bestille en leveringsdato eller et tidspunkt. Shopee oplyser 1 til 25 hverdage for ordrer fra sælgere i Brasilien, regnet fra afhentning, og generelt 30 til 50 kalenderdage for internationale ordrer. Ordresiden viser din forventede dato.

**Leveringsforsøg.** Shopees leveringspartnere gør 3 forsøg, før ordren går tilbage til sælgeren, og en mislykket levering refunderes automatisk. Adressen kan kun ændres én gang, inden betalingen er bekræftet. Derefter er Shopees svar at lade forsøgene udløbe og tage refusionen.

**Kodeordet (palavra-chave).** Nogle ordrer får en tilfældig adgangskode, som du oplyser til chaufføren ved døren; kun én, der kender den, kan modtage pakken. Den står på ordresiden samt i Shopees e-mail og notifikation. Hvis du ikke er hjemme, kan du give den til en, du stoler på, såsom en nabo eller bygningens porteiro (portner). Oplys den aldrig, før pakken er i dine hænder, og afvis en levering udstedt til et andet navn eller en anden adresse.

**Afhentning hos Agência Shopee ("Retire Fácil").** Hvor det tilbydes, vælger du det ved kassen under "Opção de Envio" (forsendelsesvalg) > "Ver mais" (se mere) > "Retire Fácil" (nem afhentning); du kan ikke skifte til hjemmelevering senere. Når pakken ankommer, sender Shopee en PIN-kode via WhatsApp, e-mail eller i appen, hvor ordresiden også viser sidste afhentningsdag. Vis PIN-koden og sporingsnummeret ved skranken; enhver med begge dele kan afhente for dig. Du har 7 hverdage, hvorefter SPX tager pakken tilbage. Hvis et afhentningssted midlertidigt er utilgængeligt, kan Shopee levere til din standardadresse i stedet. [SPX's kort](https://spx.com.br/service-point) finder afhentningssteder: vælg "Retirar um pacote" (hent en pakke).

## Pakker fra udlandet: Remessa Conforme og skatter

Receita Federal lister Shopee blandt de butikker, der er certificeret i programmet Remessa Conforme (PRC). Hos en certificeret butik betales importtold og ICMS ved kassen. Tjek, at skatterne vises på betalingsskærmen: gør de ikke det, siger Receita, at de opkræves, når pakken ankommer, og du mister den nedsatte toldsats.

Satserne på Receitas side (opdateret 12. juni 2026):

- **Importtold** hos en certificeret butik, for en pakke til en privatperson, på angivelser registreret fra 12. maj 2026: 0 % op til US$50 i toldværdi (varer, fragt og forsikring); over US$50 er den 60 %, med modværdien af US$30 trukket fra tolden.
- **ICMS**, delstatsskatten: aktuelt 17 % til 20 % afhængigt af delstat, certificeret butik eller ej.

Shopee siger, at et uregelmæssigt CPF (skattenummer) kan blokere et internationalt køb, og importskatter refunderes ikke. Hvis tolden tilbageholder en ordre, som Anjun Courier leverer, beder Shopee om betalings- og prisdokumentation, kopi af legitimation samt Receitas værdiformular (RCV). For en Correios-pakke tjekker du for afventende punkter i Correios' sporing; se [Correios Brazil](carrier:correios-br). Receita sender ikke girokort (boletos), ringer ikke og sender ikke e-mails for at opkræve disse skatter.

## SPX-pakke der ikke opdaterer, er forsinket eller ikke modtaget

**Ingen opdatering i dagevis.** Shopee siger, at det er almindeligt: sporingen ændrer sig kun, når pakken scannes på et nyt center, så lange ture mellem delstater, weekender og køer på hubber lader den stå stille. En rute, der ser ud til at bevæge sig væk fra dig, er også en del af planen. Normalt dukker flere trin op på én gang, når pakken går ud til levering. Se [sporing der ikke opdateres](guide:tracking-not-updating).

**Nummeret virker ikke.** Pakken er måske ikke afhentet endnu, eller nummeret kan være forkert eller endnu ikke i systemet. Spørg sælgeren i Shopees chat; Shopee siger, at det ikke betyder, at pakken er bortkommet.

**Forsinket.** Vent, til den forventede dato er passeret. Derefter kan du bede om refusion: "Eu" > "A Caminho" > ordren > "Pedido de Reembolso" (refusionsanmodning), årsag "Não recebi o pedido" (Jeg modtog ikke ordren). Sælgeren har 2 dage til at svare, ellers går refusionen igennem af sig selv. Shopee siger, at de fleste forsinkede ordrer ankommer inden for 5 dage efter den forventede dato.

**Leveret men ikke modtaget.** Tjek med naboer, familie og bygningens reception eller porteiro, og bed derefter om refusion i appen: for Entrega Padrão inden for 7 dage fra levering. Shopee kan lade transportøren undersøge sagen ("acareação"): de kan kontakte dig via WhatsApp eller e-mail, eller chaufføren kan vende tilbage. Mere i [leveret men ikke modtaget](guide:delivered-not-received).

**Returneret.** Efter `Pedido será devolvido ao vendedor` er pakken på vej tilbage. Shopee refunderer en mislykket levering automatisk; se [returneret til afsender](guide:returned-to-sender).

## SPX Express kontakt: gå gennem Shopee

Shopee siger, at du ikke kan kontakte transportøren direkte om sporing eller levering: Shopee håndterer det under sin Garantia Shopee (Shopee-garanti). Sådan når du Shopee:

- **Chat Shopee**: i appen, "Eu" > "Central de Ajuda" (Hjælpecenter), rul til "Atendimento ao Cliente" (Kundeservice) og vælg "Chat Shopee". Mandag til fredag 8:00 til 22:00, weekender 8:00 til 20:00, Brasília-tid.
- **Anmodningsformular**: når som helst fra [siden med kundeservices åbningstider](https://help.shopee.com.br/portal/4/article/141507). Hav ordre-ID'et klar.
- **En chauffør, der opførte sig dårligt**, fx bad om ekstra penge: anmeld det via Chat Shopee.
- **Stadig uløst?** Shopee Brasil er på [consumidor.gov.br](https://www.consumidor.gov.br), statens klageplatform. Virksomhederne dér forpligter sig til at svare inden for 10 dage. Du skal bruge en gov.br-konto på sølv- eller guldniveau.

> Shopee kontakter dig kun via officielle kanaler, som appen, verificerede sociale konti eller e-mails, der slutter på shopee.com. Fragt betales altid i appen: en besked, der beder dig betale for forsendelse et andet sted, er svindel. Se [svindel-sms'er om leveringer](guide:delivery-scam-texts).

## Spor en SPX Express-pakke med Peek

[Peek](/) genkender SPX Express Brazil med det samme for et `BR`-nummer med 12 cifre og et afsluttende ciffer eller bogstav. Et sporingslink fra spx.com.br (`/track?` eller `/detail/` med nummeret) peger også på SPX, selv når en sms skriver det uden `https://`. Peeks SPX-opslag tager kun `BR`-numre, ikke Shopee-ordre-ID'er.

Peek læser den samme sporing som spx.com.br og viser statussen, SPX's egne linjer (på portugisisk, enkelte på engelsk), det sted SPX angiver for scanninger ved sine centre, hubber og havne, samt leveringstidspunktet. Den viser også visse linjer, som SPX's side skjuler, såsom `Seu pedido chegou ao último centro logístico` (ankommet til det sidste logistikcenter) eller en mislykket afhentning hos sælgeren ("Label created"). Når den mislykkede afhentning kommer efter `Pedido postado …`, skete den på indleveringsstedet: pakken bliver der, og Peek viser "Received by carrier", medmindre SPX oplyser, at sælgeren ikke havde klargjort ordren ("Label created"). Der er ingen forventet leveringsdato, vægt, afhentningssted eller leverende partner. På et delt link viser leveringslinjen kun "Delivered", uden navnet på den, der tog imod pakken. Ordren, dens kodeord, Agência-PIN-koden og refusioner bliver i Shopee-appen.

Mens SPX endnu ikke kender nummeret, viser Peek "Waiting for SPX Express Brazil" og fortsætter med at tjekke. Hvis SPX stadig ikke kender det to dage senere og intet andet har svaret på det, gør Peek opmærksom på det og tilføjer, at en pakke fra udlandet kan være flere dage om at dukke op. På en Peek-konto tjekkes nummeret derefter kun 3 og 7 dage efter tilføjelsen og efter 14 dage slet ikke mere, medmindre pakken opdateres manuelt, eller dens link åbnes. Hvis pakken stadig er undervejs og der går 4 dage uden en ny scanning, viser Peek "Get help from SPX Express Brazil", som åbner siden med Shopees kundeservices åbningstider.

Mens du har pakken åben, eller på dens leveringsdag med notifikationer slået til, tjekker Peek op til hvert 10. minut, eller hvert 2. minut fra kl. 6:00 lokal tid den dag SPX scanner pakken som ude til levering, mens SPX's egen sporing svarer; ellers hver time. På leveringsdagen tjekker Peek sjældnere efter nogle timer uden nyt. Gennem sporingstjenester alene: hver time, hver 3. time efter en stille dag og op til hvert 15. minut den dag, mens du har den åben eller notifikationer er slået til. Efter to dage uden nyt (12 timer mens pakken stadig viser "Label created" eller "Received by carrier") tjekker Peek hver time, og hver 6. time efter syv dage uden nyt på "Label created". Når pakkens notifikationer er slået fra, og ingen har åbnet Peek eller pakkens link inden for den seneste time, tjekker Peek den hver 6. time, også når den er ude til levering. Den kan give besked med "Every scan", "Important steps" eller "Delivery only". Den kan ikke kontakte SPX eller Shopee for dig.

## Spørgsmål om SPX Express Brazil-sporing

### Er SPX Express det samme som Shopee i Brasilien?

Ja, det er Shopees eget officielle logistiknetværk i Brasilien, drevet af SPX Express Brasil Ltda. på tværs af mere end 100 logistikhubber og 11 distributionscentre.

### Hvordan sporer jeg et SPX Express BR-pakkenummer?

Åbn Shopee-appen ("Eu" > "Minhas Compras" > din ordre > "Status de Envio"), indtast `BR`-sporingsnummeret på spx.com.br, eller indsæt det i Peek ovenfor.

### Hvad betyder "Pedido em rota de entrega para seu endereço"?

Pakken er ude til levering til din adresse, og SPX siger, at du kan forvente den i løbet af de næste par timer. Hvis ordren har et leveringskodeord (palavra-chave), skal du have det klar til chaufføren.

### Hvor lang tid tager SPX Express, og hvor mange forsøg gør de?

Shopee oplyser 1 til 25 hverdage fra afhentning for ordrer inden for Brasilien og generelt 30 til 50 kalenderdage for internationale ordrer. Partnere gør 3 leveringsforsøg, før pakken returneres til automatisk refusion; Agência Shopee-afhentningssteder opbevarer pakker i 7 hverdage.

### Kan jeg kontakte SPX Express Brazil direkte?

Shopee siger nej: de håndterer al sporing, leveringsproblemer og refusioner gennem Chat Shopee (mandag til fredag 8:00 til 22:00, weekender 8:00 til 20:00 Brasília-tid) eller kundeservices anmodningsformular.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – Shopees integrerede logistik i Brasilien, hubber og distributionscentre, sporingsfelt, Agência Shopee-finder, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – sporing i Shopee-appen
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – afhentningskort, "Retirar um pacote"
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – Shopees egen officielle logistik i Brasilien
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – navn, afhentning, distributionscenter, partnere
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – leveringstyper, sporing i appen, ingen direkte transportørkontakt, 3 forsøg
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios-koder
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – sporingsnummer delt automatisk
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – forventet dato, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – ordre-ID
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – sælgerlevering og sporingslink
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios til ordrer fra udlandet
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios eller Anjun Courier, dokumenter, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1 til 25 hverdage, 30 til 50 dage
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – ingen tidsbestilling, forsøg, automatisk refusion
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – adresseændringer
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – kodeord, 3 forsøg, refusion
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – en du stoler på
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – afvisning af forkert levering
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, notifikationer, PIN, frist
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN og sporingsnummer, 7 hverdage, SPX tager den tilbage, intet skift, omdirigering
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – ingen daglige opdateringer, dage i transportlastbilen mellem delstater, 5 dage efter forventet dato
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – ruteændringer
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – årsager, spørg sælgeren
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – refusionstrin, 2 dage til sælgeren
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – tjek, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 dage efter levering
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, åbningstider
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – åbningstider, anmodningsformular
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – anmeldelse af chauffør
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – officielle kanaler, fragt betalt i appen
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – uregelmæssigt CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – samme refusionstrin, importskatter refunderes ikke
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – satser fra 12. maj 2026, ICMS, betaling, svindel
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – skatter ved kassen
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee certificeret
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 dage, gov.br-kontoniveau
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX's statuslinjer, nummerformater, links, hvad Peek viser
:::
