---
title: Seguimento SpeedPAK: encomendas eBay, estados e contacto
description: Segue uma encomenda SpeedPAK do eBay pelo número de 28 caracteres: estados explicados, quem entrega no teu país e quem contactar se parar.
slug: seguimento-speedpak
published: 2026-11-23
updated: 2026-12-25
---

O SpeedPAK é o serviço de envio transfronteiriço do eBay, operado em parceria com a empresa de logística Orange Connex para encomendas enviadas a partir da China. O código tem 28 caracteres e começa por `ES`, `EE` ou `EX`: escreve-o na [página de seguimento da Orange Connex](https://www.orangeconnex.com/tracking) ou cola-o na caixa acima. No eBay, o número surge como ligação junto ao artigo no Histórico de compras.

## Número de seguimento SpeedPAK: como reconhecê-lo

Todos os números SpeedPAK lidos no seguimento da Orange Connex têm 28 letras e dígitos, iniciados por `ES`, `EE` ou `EX`. Com caracteres inventados:

| Número | O que é |
| --- | --- |
| `ES4829173640582917364058290N` | `ES` e 13 dígitos, depois 13 letras ou dígitos: SpeedPAK. |
| `EE4829173640582917364058295X` | `EE` e 13 dígitos, depois 13 letras ou dígitos: também SpeedPAK. |
| `EX4829173640582917364058291A` | `EX` e 13 dígitos, depois 13 letras ou dígitos: SpeedPAK (nos envios observados, transportados pela [DHL Express](carrier:dhl-express)). |
| `EE482917367CN` | Duas letras, nove dígitos, duas letras: código postal internacional, não SpeedPAK. |

As páginas do eBay para vendedores referem também códigos SpeedPAK iniciados por `EM`, que o Peek não segue junto do SpeedPAK. Cola-os na mesma: o Peek pergunta por eles a serviços de seguimento.

**Onde encontrar o número.** No Histórico de compras do eBay, o código aparece como ligação junto ao artigo. Se compraste como convidado, abre o e-mail cujo assunto começa por «Order Confirmed», escolhe «View order details» e depois «Show delivery details». Se não existir código, o eBay aconselha contactar o vendedor para pedir que o carregue. Mais dicas em [como encontrar um número de seguimento](guide:find-tracking-number).

**Um segundo número mais tarde.** Quando a encomenda chega ao país de destino, o histórico do SpeedPAK indica frequentemente a transportadora que faz a entrega final e o respetivo número, que pode ser seguido no site dessa transportadora.

## Estados de seguimento SpeedPAK e o seu significado

O seguimento da Orange Connex está disponível apenas em inglês ou chinês. Se abrir em chinês, muda o idioma na própria página. Eis as linhas principais, por ordem:

| O que o SpeedPAK mostra | O que significa para ti |
| --- | --- |
| `Shipment Data Received` | O vendedor criou a etiqueta. O SpeedPAK tem os dados, mas ainda não tem a encomenda. |
| `Package Received` | Recolhida junto do vendedor. |
| `Arrived at Regional Distribution Center` | Num centro de triagem, geralmente ainda na China. |
| `Export Customs Declaration Completed` | Liberada para sair do país de origem. |
| `Departed from Origin Country` | O voo partiu. |
| `Arrived at Destination Hub` | Chegou ao país de destino, antes da alfândega de importação. |
| `Import Customs Clearance Completed` | Passou na alfândega do país de destino. |
| `Destination DC arrival` | Num depósito de distribuição do país de destino. |
| `Out for delivery` | Com o estafeta hoje. |
| `Delivered` | Entregue. |

Algumas frases variam conforme o envio: `Arrived at destination country` e `The consignment has arrived in the country of destination` significam o mesmo que `Arrived at Destination Hub`. `Shipment Picked Up (A-SCAN)` é o primeiro registo físico após a recolha.

Uma linha como `LM Carrier: [transportadora] , LM tracking No.: [número]` marca a transferência: `LM` significa última milha (*last mile*) e identifica quem entrega à tua porta, com o respetivo código. A partir daí, o histórico retransmite os registos dessa transportadora nas suas próprias palavras, por exemplo `The item is received by PostNL`. Na rota internacional da PostNL surgem em inglês os passos dos correios de destino: `Item is cleared by customs` (libertada pela alfândega) e `Arrival at Delivery Post Office` (no posto postal de entrega), ambos «Em trânsito» no Peek, e, após tentativa falhada, `The item is being held, addressee being notified`: aguarda levantamento nessa estação («Pronta para levantamento»). Algumas linhas permanecem em chinês mesmo na versão inglesa: `货物运输中` significa apenas «mercadoria em trânsito». `Delivered. (Recipient's front door)` indica onde foi deixada.

O seguimento pode ficar vários dias em `Arrived at Destination Hub` ou numa linha aduaneira antes de a transportadora local registar a encomenda. Para perceber o que acontece na fronteira, consulta o [guia de encomendas na alfândega](guide:customs).

## Quem entrega as encomendas SpeedPAK

O SpeedPAK não entrega diretamente à tua porta: o histórico indica a transportadora que assume o envio no teu país. Nos históricos analisados para esta página, a [USPS](carrier:usps), a [UniUni](carrier:uniuni) e a DHL eCommerce (depois USPS) entregaram nos EUA, enquanto a PostNL (escrita «NL Post») encaminhou envios para a Suíça e para Portugal.

Nenhuma página do eBay ou da Orange Connex indica de forma fixa qual a transportadora de entrega em Portugal, no Reino Unido, na Alemanha, em França, em Itália ou em Espanha. Não tentes adivinhar: aguarda pela linha `LM Carrier` ou pergunta ao vendedor.

Nenhuma página do SpeedPAK ou da Orange Connex fixa regras para destinatários sobre tentativas de entrega, avisos, pontos de levantamento, cacifos ou prazos de guarda. Essas regras dependem da transportadora final, pelo que, assim que tiveres o nome e o número dela, deves consultar o respetivo site para reagendar ou verificar onde levantar.

Algumas encomendas SpeedPAK têm seguimento apenas parcial. A Orange Connex indica que no serviço Economy está disponível seguimento a meio caminho («half way tracking information is available») e o escalão europeu alargado do eBay só é seguido desde a recolha até ao país de destino. Nesses casos, o histórico pode parar assim que a encomenda aterra.

**Quanto tempo demora.** A tabela do eBay para vendedores indica 8 a 12 dias para o SpeedPAK para os EUA e para 17 países europeus (incluindo Reino Unido e Irlanda) e 10 a 15 dias para o escalão europeu alargado. A Orange Connex dá 8 a 12 dias úteis para o serviço Standard. São tempos de referência, não uma data garantida para a tua encomenda.

## SpeedPAK sem atualizações ou encomenda desaparecida

**Sem novidades.** A Orange Connex pede aos compradores que contactem o vendedor para confirmar o envio e que falem com ele se não houver movimento há mais de cinco dias. Vê também [porque o seguimento não atualiza](guide:tracking-not-updating). Os prazos do eBay estão resumidos em [seguir uma encomenda eBay](guide:ebay-orders).

**Atrasada ou perdida.** No eBay UK tens até 30 dias de calendário após a data estimada de entrega para comunicar que o artigo não chegou. O vendedor deve responder no prazo de 3 dias úteis; se não o fizer ou não resolver, podes pedir ao eBay que intervenha dentro de 21 dias úteis após abrir o pedido, e o eBay costuma responder em 48 horas. O eBay indica que os reembolsos ficam normalmente disponíveis em 3 a 5 dias úteis.

**Entregue mas não recebida.** O eBay sugere verificar primeiro junto dos vizinhos e, se continuar desaparecida, abrir o mesmo pedido de ajuda.

A página de reclamações da Orange Connex destina-se apenas a vendedores, não a destinatários: pedidos e reembolsos tratam-se junto do vendedor e do eBay.

## Apoio ao cliente e contactos SpeedPAK

Nem o eBay nem a Orange Connex publicam uma linha SpeedPAK específica para destinatários na Europa. A própria Orange Connex pede aos compradores que contactem o vendedor através do eBay ou da plataforma onde compraram.

O apoio ao cliente da Orange Connex indicado no seu site:

- **Telefone:** 400 126 0008 (China continental) e 852 30183458 (Hong Kong).
- **Horário:** segunda a sábado das 9h00 às 18h00 (hora padrão da China); encerrado aos domingos e feriados nacionais.
- **E-mail:** CS@orangeconnex.com.

O eBay apresenta o mesmo e-mail e horário (hora padrão da China) na sua página para vendedores. Assim que a transportadora final estiver identificada, é o apoio ao cliente dessa transportadora que pode agir sobre uma entrega falhada.

## Seguir uma encomenda SpeedPAK com o Peek

O [Peek](/) reconhece imediatamente um número de 28 caracteres iniciado por `ES`, `EE` ou `EX`, pois nenhuma outra transportadora usa esse formato. Ligações de orangeconnex.com ou orangeconnex.cn que contenham o número também funcionam. O Peek mostra o estado, o histórico com localidade e país de cada registo, o país de destino, a hora de entrega e a transportadora final com o respetivo número. O SpeedPAK não indica data prevista de entrega nem ponto de levantamento, pelo que o Peek não os pode mostrar.

Quando o SpeedPAK indica a transportadora de entrega, o Peek pode consultá-la e mudar para ela assim que mostrar progresso mais recente. A encomenda mantém o número que adicionaste, a página indica «Entrega: …» com essa transportadora e apresenta o código próprio dela com ligação para o respetivo seguimento. Enquanto essa transportadora tiver apenas o pré-aviso sem registo próprio, surge «Anunciada a …, ainda não recebida». Isto depende do que o SpeedPAK publica, pelo que nem todas as encomendas o têm.

Enquanto mantiveres a encomenda aberta no Peek, ou no dia da entrega com as notificações ligadas, o Peek verifica até de 10 em 10 minutos — e a cada 2 minutos a partir das 6h00 locais no dia em que sai para entrega, enquanto o seguimento do SpeedPAK responder (só através de serviços de seguimento, de hora a hora, de 3 em 3 horas após um dia sem novidades e, nesse dia, até de 15 em 15 minutos enquanto a tiveres aberta ou com as notificações ligadas). Caso contrário, verifica de hora a hora. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Quando outra transportadora assume a entrega, o Peek segue o ritmo dessa transportadora. Após dois dias sem novidades (12 horas enquanto a encomenda continuar em «Etiqueta criada» ou «Aceite pela transportadora»), verifica de hora a hora, e a cada 6 horas após sete dias em «Etiqueta criada», a menos que a entrega esteja prevista para esse dia. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem a respetiva ligação na última hora, o Peek verifica-a de 6 em 6 horas, mesmo em distribuição. Se uma encomenda em «Etiqueta criada», «Aceite pela transportadora» ou «Em trânsito» passar quatro dias sem novos registos, o Peek mostra «Sem atualizações há quatro dias» (ou «Sem atualizações desde…» com a data) e, depois de «Etiqueta criada», também «É habitual uma encomenda ficar sem novidades em voos longos, na alfândega ou ao fim de semana.» e a ligação «Pede ajuda a SpeedPAK». Podes escolher alertas para «Todos os registos», «Passos importantes» ou «Só a entrega». O Peek não pode contactar o SpeedPAK nem o vendedor, nem abrir reclamação por ti.

## Perguntas sobre o seguimento SpeedPAK

### O que é o eBay SpeedPAK?

É o serviço de envio do eBay para encomendas internacionais, gerido pela Orange Connex e criado sobretudo para envios da China. O eBay disponibiliza-o também a partir de alguns outros países; a partir da Alemanha envia para os EUA, Reino Unido e Austrália.

### O SpeedPAK é legítimo?

Sim: o eBay apresenta o SpeedPAK como o seu próprio serviço de envio, desenvolvido com a Orange Connex. Se a encomenda não chegar, reportas ao vendedor e ao eBay como em qualquer compra no eBay.

### Que transportadora entrega o SpeedPAK em Portugal?

Nenhuma página oficial do eBay ou da Orange Connex fixa um único parceiro para Portugal; nos históricos analisados, a PostNL encaminhou envios para Portugal. A linha `LM Carrier` no seguimento indica o parceiro da tua encomenda quando o SpeedPAK o publica.

### Porque aparece chinês no seguimento do SpeedPAK?

A página da Orange Connex existe só em inglês e chinês. Uma ligação com o teu número pode abrir em chinês, consoante o idioma do navegador e a tua última visita; aberta diretamente, orangeconnex.com/tracking começa em inglês. Usa o seletor de idioma na página; mesmo assim, algumas linhas permanecem em chinês.

:::sources
- [Orange Connex: Tracking For SpeedPAK](https://www.orangeconnex.com/tracking) – contactos (400 126 0008, 852 30183458, CS@orangeconnex.com), horário, idiomas
- [Orange Connex: FAQ](https://www.orangeconnex.com/helpFAQ) – serviços Standard e Economy, 8 a 12 dias úteis, seguimento a meio caminho
- [Orange Connex Logistics DE: Tracking](https://globalshipping.orangeconnex.de/tracking) – contactar o vendedor, cinco dias sem movimento, atrasos na transferência local
- [Orange Connex Logistics DE: Help centre](https://globalshipping.orangeconnex.de/helpPage) – compradores devem falar com o vendedor
- [Orange Connex: Claims](https://help.orangeconnex.com/helpCentre/claims.html) – reclamações destinadas apenas a vendedores
- [eBay: SpeedPAK shipping services](https://export.ebay.com/sea-en/speedpak/speedpak-shipping-services/) – serviço da China, prazos, países, contacto em hora padrão da China
- [eBay: eBay SpeedPAK](https://export.ebay.com/en/services-tools/ebay-speedpak/) – parceria Orange Connex, códigos EX, EM e EE
- [eBay UK: International purchases and postage](https://www.ebay.co.uk/help/buying/postage-delivery/changing-delivery-address-method/international-purchases-postage-buy?id=4057) – SpeedPAK da Alemanha para EUA, Reino Unido e Austrália
- [eBay UK: Tracking your item](https://www.ebay.co.uk/help/buying/postage-delivery/tracking-item?id=4027) – Histórico de compras, compras como convidado, número em falta
- [eBay UK: Get help with an item that hasn't arrived](https://www.ebay.co.uk/help/buying/returns-refunds/get-help-item-hasnt-arrived?id=4042) – 30 dias, 3 e 21 dias úteis, reembolsos, vizinhos
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – dados lidos pelo Peek, códigos EX com DHL Express
:::
