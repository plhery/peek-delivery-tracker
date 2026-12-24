---
title: Rastreamento Purolator: PIN, status e entregas perdidas
description: Rastreie uma encomenda Purolator com o seu PIN: o que significam "On vehicle for delivery" e outros status, guarda de 5 dias úteis, alfândega e telefone.
slug: rastreamento-purolator
published: 2026-11-29
updated: 2026-12-25
---

A Purolator é uma transportadora canadense de encomendas e cargas controlada majoritariamente pela Canada Post. Informe seu Purolator PIN (Package Identification Number, geralmente 12 dígitos ou 3 letras e 9 dígitos) ou a referência do remetente de até 15 caracteres em [purolator.com](https://www.purolator.com/en/shipping/tracker), ou cole o PIN no campo acima. O PIN vem na confirmação de envio do remetente e acompanha a encomenda desde `Shipper created a label`, passando por `On vehicle for delivery`, até a retirada ou entrega.

## Código de rastreamento Purolator: o PIN e como ele é

A Purolator chama seu código de rastreamento de PIN, sigla para Package Identification Number. Cada envio recebe um, e a Purolator o trata como sua referência em todo contato sobre aquela remessa. Portanto, PIN e código de rastreamento são a mesma coisa.

| Exemplo (inventado) | O que é |
| --- | --- |
| `482917364051` | 12 dígitos. O Peek lê o último como dígito verificador. |
| `BKM482917364` | 3 letras e 9 dígitos. O rastreador da Purolator também classifica isso como PIN. |

O rastreador da Purolator também aceita uma referência de rastreamento de até 15 caracteres, caso o remetente tenha definido uma: um número de pedido, um código ou até uma frase. Ela funciona como um PIN.

Doze dígitos é um tamanho comum. DPD France, Mondial Relay, Colis Privé, BRT, FedEx e várias transportadoras chinesas também usam códigos de 12 dígitos, então verifique qual transportadora consta no e-mail da loja. Um código de 16 dígitos nunca é da Purolator (costuma ser da [Canada Post](carrier:canada-post)), e 13 caracteres terminando em `CA` pertencem à Canada Post. Veja mais em [formatos de código de rastreamento](guide:tracking-number-formats).

Uma remessa também pode receber um novo PIN no caminho: o histórico mostra então uma leitura com o novo código.

## O que significam os status de rastreamento da Purolator

O rastreador da Purolator exibe um título principal (`Shipment Created`, depois `Delivered`) acima de uma lista de leituras. Estas são as leituras em inglês; o site em francês da Purolator mostra as versões em francês.

| Status da Purolator | O que significa para você |
| --- | --- |
| `Shipper created a label` | O remetente criou a etiqueta. A Purolator ainda não tem o pacote. |
| `Label information electronically submitted` | O mesmo: os dados da etiqueta chegaram à Purolator, o pacote ainda não. |
| `Picked up by Purolator` | A Purolator já está com ele. |
| `Arrived at sort facility` | Chegou a um terminal da Purolator; o local indica a cidade e a província do terminal. |
| `Departed sort facility` | Saiu do terminal rumo ao próximo ou ao seu depósito local. |
| `Delayed in transit due to missed connection` | Atraso interno na rede da Purolator. O pacote continua seguindo viagem. |
| `Cleared customs` | Do exterior: a alfândega liberou e o pacote retomou o trajeto. |
| `On vehicle for delivery` | Está no caminhão para entrega hoje. |
| `Attempted delivery - receiver unavailable` | O motorista veio e ninguém pôde receber. |
| `Address correction required - missing entry code` | O motorista não conseguiu entrar no seu prédio. |
| `Available for pickup for 5 business days from arrival date at the counter` | Está aguardando retirada em um balcão. |
| `Shipment delivered` | Entregue a você ou retirado por você no balcão. |

`Delayed in transit due to rail delay` funciona como a conexão perdida: a própria rede da Purolator está atrasada, sem problema com seu pacote. `Address correction required - resolution in progress` significa que a Purolator está corrigindo o endereço; costuma ser seguido por `Shipment scheduled for delivery next business day`, indicando que a remessa voltou ao fluxo normal.

`Shipment unavailable - En route to Purolator pickup location` significa que o pacote está a caminho do balcão que vai guardá-lo. Você não pode retirá-lo até aparecer a leitura `Available for pickup…`.

## Tentativa de entrega, retirada e assinaturas na Purolator

Quando ninguém está em casa, o rastreamento normalmente mostra `Attempted delivery - receiver unavailable`, depois `Available for pickup for 5 business days from arrival date at the counter` na mesma cidade e `Shipment delivered` após a retirada. Essa guarda de 5 dias úteis consta no próprio texto da Purolator, portanto não demore demais.

Os balcões usados pela Purolator para guardar encomendas são seus Purolator Shipping Centres, agentes autorizados de envio e lojas PostNet. O Service Guide da Purolator lista mais de 130 Shipping Centres e mais de 550 agentes autorizados pelo Canadá, e o [localizador de centros](https://www.purolator.com/fr/expedition/trouver-un-centre-dexpedition) ajuda a encontrá-los.

A exigência de assinatura depende do que o remetente escolheu:

- **Sem assinatura** é o padrão para entregas residenciais. "Signature required" é uma opção marcada pelo remetente.
- **Assinatura de adulto obrigatória**: você apresenta na porta um documento oficial com foto que comprove a idade. Sem ele, o pacote não é entregue e vai para um Shipping Centre ou agente, onde é exigido documento oficial com foto e endereço válido. Esses pacotes nunca são deixados na porta.

O remetente também pode enviar como "Hold for pickup", fazendo o pacote ir direto para um depósito da Purolator em vez do seu endereço.

## Rastreamento Purolator parado, atrasado ou extraviado

Nenhum resultado normalmente significa que a Purolator ainda não escaneou o pacote. A ajuda da Purolator informa que o rastreamento mostra detalhes apenas depois de receber e escanear fisicamente o pacote. Confira também os dígitos: um único dígito errado já basta para não retornar resultado.

Atrasos aparecem no histórico com leituras próprias (conexão perdida, atraso ferroviário); a ajuda mais antiga da Purolator também menciona atrasos climáticos e mecânicos. O pacote continua seguindo depois deles. Veja mais em [rastreamento que não atualiza](guide:tracking-not-updating).

Extraviado, danificado ou marcado como entregue sem estar lá? Contate primeiro a loja: é o remetente quem tem o contrato com a Purolator. A loja pode informar como funciona uma reclamação.

Bens enviados por courier dos Estados Unidos ou do México podem ter isenção de direitos alfandegários quando valem até CAD 150, e de impostos sobre vendas e consumo até CAD 40, segundo as regras da Canada Border Services Agency (CBSA). Não é permitido dividir um pedido em vários pacotes para ficar abaixo desses limites. O importador paga taxas e impostos, e a CBSA não regula taxas de desembaraço: elas são definidas pela própria transportadora. Veja mais em [encomendas retidas na alfândega](guide:customs).

## Telefone de atendimento ao cliente da Purolator

O telefone da Purolator no Canadá, segundo o Service Guide em vigor desde 30 de junho de 2026, é **1 888 SHIP-123 (1 888 744-7123)**. Tenha seu PIN em mãos: a Purolator pede o número em todo contato sobre uma remessa.

Recebeu um SMS sobre tentativa de entrega com um link? Não toque nele: digite o PIN diretamente no rastreador da Purolator. O Governo do Canadá orienta encaminhar mensagens de spam por SMS para 7726 (SPAM).

## Rastreando encomendas da Purolator com o Peek

O [Peek](/) consulta a Purolator para códigos de 3 letras e 9 dígitos, exceto alguns prefixos de letras pertencentes a outras transportadoras, mas não a define só pelo formato: remessas domésticas da TNT Australia e alguns códigos da Colis Privé têm aparência igual, então o Peek consulta TNT Australia e Colis Privé também e acompanha a encomenda na que reconhecer o código. Quando a Purolator reconhece o código, o Peek mostra "Purolator está com esta encomenda." Um código de 12 dígitos também é compartilhado: se começa com 0 a 6 e passa no dígito verificador, o Peek consulta Purolator, BRT, Colis Privé, Sending, Paquetexpress e Metropolitan Warehouse, cinco de uma vez e a sexta se nenhuma das cinco conhecer o código, começando pela Purolator para leitores no Canadá, e indica a que reconhecer. Se transportadoras de marcas diferentes reconhecerem o código, ou se nenhuma reconhecer, escolha Purolator em "Trocar", ou em "Trocar transportadora" em uma encomenda já adicionada. Links de purolator.com com `pin=`, `pins=` ou `searchValue=` também funcionam.

O Peek mostra o status, cada leitura com cidade, província e país no mapa, o dia previsto de entrega, o país de destino e, para envios de um único volume, o peso. Os status permanecem no inglês da Purolator, exatamente como escritos. O Peek não mostra qual balcão guarda o pacote (apenas o texto `Available for pickup…`) nem permite alterar a entrega.

Os horários das leituras aparecem no fuso horário do seu aparelho. Em remessas internacionais, a Purolator envia os horários sem fuso horário: o Peek então os interpreta pelo relógio da cidade da leitura e continua exibindo o histórico da própria Purolator. O site da Purolator às vezes responde ao Peek com uma verificação em vez dos dados; nesses casos, serviços de rastreamento preenchem as informações.

Enquanto você está com a encomenda aberta no Peek, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos; no dia em que a Purolator escaneia o pacote como saiu para entrega, a partir das 6h no horário local da leitura mais recente, a cada 2 minutos enquanto o próprio rastreador da Purolator responder. Caso contrário, verifica de hora em hora. No dia da entrega, após algumas horas sem novidades, o Peek verifica com menos frequência. Depois de 12 horas apenas em "Etiqueta criada" ou "Recebida pela transportadora", ou dois dias sem novidades, verifica de hora em hora, e a cada 6 horas após sete dias em "Etiqueta criada". Quando o site da Purolator responde com uma verificação e apenas serviços de rastreamento respondem, o Peek verifica de hora em hora, a cada 3 horas depois de passar um dia sem nova leitura e, no dia em que sai para entrega, até a cada 15 minutos enquanto a encomenda estiver aberta no Peek ou com notificações ativadas. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a leitura mais recente tem quatro dias e a encomenda continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek destaca o dia daquela leitura, como "Sem atualizações desde Seg 12 Out". A página da encomenda mostra então "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana.", com o link "Pedir ajuda a Purolator" para a página de contato da Purolator. Depois de três semanas sem nova leitura, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

O Peek pode notificar você em "Cada movimentação", "Etapas importantes" ou "Só a entrega".

## Perguntas sobre o rastreamento Purolator

### O que significa "On vehicle for delivery" na Purolator?

Significa que o seu pacote está no caminhão de entrega da Purolator para entrega hoje. Se ninguém puder receber, o rastreamento costuma mostrar `Attempted delivery - receiver unavailable` e depois `Available for pickup for 5 business days from arrival date at the counter`; se o motorista não conseguir entrar no prédio, mostra `Address correction required - missing entry code`.

### Um PIN da Purolator é o mesmo que código de rastreamento?

Sim. PIN é o nome usado pela Purolator para seu código de rastreamento, normalmente com 12 dígitos ou 3 letras e 9 dígitos.

### Por que meu código de rastreamento da Purolator não funciona?

Na maioria das vezes a Purolator ainda não escaneou o pacote: o rastreamento só começa depois que a Purolator o recebe fisicamente. Caso contrário, confira se houve erro de digitação, confirme com a loja se é mesmo um código da Purolator ou procure um novo PIN no histórico.

### Por quanto tempo a Purolator guarda um pacote para retirada?

Por 5 dias úteis a partir da data de chegada ao balcão, como diz o status `Available for pickup for 5 business days from arrival date at the counter`. Leve documento oficial com foto se a encomenda exigir assinatura de adulto.

### É possível rastrear na Purolator sem código de rastreamento?

Apenas com a referência de rastreamento do remetente, se o remetente definiu uma: o rastreador da Purolator aceita essa referência como um PIN. Caso contrário, peça o PIN à loja.

:::sources
- [Purolator: Tracker](https://www.purolator.com/en/shipping/tracker) – formatos de PIN, textos dos status, títulos principais, guarda de 5 dias úteis (lido via serviço de rastreamento)
- [Purolator: Guide des services de Purolator](https://web.purolator.com/app/guides/pdf/fr/Purolator_Service_Guide_French.pdf) – número de telefone, Shipping Centres e agentes, retirada no depósito, assinaturas, assinatura de adulto
- [Purolator: Tracking Details](https://eshiponline.purolator.com/ShipOnline/Help/Default/trackingdetails_E.htm) – sem leituras antes da coleta, novo PIN, atrasos climáticos e mecânicos
- [Purolator: Tracking - By PIN / By Reference](https://eshiponline.purolator.com/ShipOnline/Help/Default/trackingRef_E.htm) – rastreamento por PIN, referência de 15 caracteres
- [Purolator: Preparing a Shipment - Shipment Confirmation](https://eshiponline.purolator.com/ShipOnline/Help/Default/shipstep3_E.htm) – o que é um PIN
- [CBSA: Memorandum D8-2-16](https://www.cbsa-asfc.gc.ca/publications/dm-md/d8/d8-2-16-eng.html) – limites de courier de CAD 150 e CAD 40, proibição de fracionamento
- [CBSA: Step 4, import guide](https://www.cbsa-asfc.gc.ca/import/guide-4-eng.html) – importador paga, taxas de desembaraço não reguladas
- [Government of Canada: Mobile spam](https://ised-isde.canada.ca/site/canada-anti-spam-legislation/en/hung-mobile-spam) – encaminhar mensagens SMS de spam para 7726
- [Wikipedia: Purolator Inc.](https://en.wikipedia.org/wiki/Purolator_Inc.) – controle acionário da Canada Post
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – o que o Peek lê
:::
