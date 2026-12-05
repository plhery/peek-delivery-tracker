---
title: Rastreamento Metropolitan Warehouse (MWD): entrega de móveis
description: Rastreie um pedido Metropolitan Warehouse & Delivery (MWD): código de 12 dígitos, significado dos status, agendamentos, prazos de avaria e contatos.
slug: rastreamento-metropolitan-warehouse
published: 2026-11-29
updated: 2026-11-29
---

A Metropolitan Warehouse & Delivery (MWD) é uma transportadora familiar de móveis fundada em 1989 em Perth Amboy, Nova Jersey. Ela faz entregas residenciais de móveis para lojas online, varejistas de móveis e designers nos 48 estados contíguos dos EUA. Rastreie um pedido com o código de 12 dígitos na [página de rastreamento da MWD](https://www.gomwd.com/track-a-shipment) ou cole o código no campo acima.

## Código de rastreamento MWD: 12 dígitos

O rastreador da MWD tem um único campo, "Tracking #", e aceita apenas 12 dígitos e nada além disso (dígitos inventados):

| Código | O que é |
| --- | --- |
| `008492716304` | O código de rastreamento MWD. A página do pedido da MWD o imprime em grupos de quatro, `0084 9271 6304`. |
| `POMS #`, `Client REF# 1`, `Client REF# 2`, `Carrier PRO #` | Outras referências na página do pedido da MWD: da própria MWD, da loja e de uma transportadora parceira. Não servem para rastrear. |

O rastreador não pede código postal nem telefone, mas pode exigir que você digite um captcha. Qualquer coisa diferente de 12 dígitos exibe "Please enter a valid tracking number of 12 digits." Um código que a MWD não tem exibe "Tracking id does not exist." Confira no e-mail da loja e pergunte à loja se não tiver nenhum código ([como encontrar seu código de rastreamento](guide:find-tracking-number)). A MWD oferece às lojas páginas de rastreamento com marca própria, então a sua loja pode enviar um link com o nome dela.

## O que significam os status de rastreamento da MWD

O rastreador da MWD exibe o histórico em inglês, do mais recente para o mais antigo, com data, linha de evento e cidade e estado. Na ordem em que normalmente aparecem:

| A MWD diz | No Peek | O que significa para você |
| --- | --- | --- |
| `Order registered` | Etiqueta criada | O pedido foi registrado na MWD. |
| `Pickup document attached` | sem alteração | Documentação da coleta. Nada se moveu. |
| `Pickup scheduled for 11/02/2026` | Etiqueta criada | A MWD agendou a coleta junto ao fornecedor. Ainda não está com seu item. |
| `Pickup completed, No exceptions` | Recebida pela transportadora | A MWD coletou o item, sem problemas anotados. |
| `Order enroute to Metro-Hub` | Em trânsito | A caminho de um hub da MWD. |
| `Furniture Received by Metro-Hub` | Em trânsito | Registrado em um hub da MWD, identificado pela cidade. |
| `Reached Delivery Hub` | Em trânsito | No hub responsável pela entrega no seu endereço. |
| `Delivery Scheduled for WEEK OF 11/09/2026` | sem alteração | Sua entrega está prevista para aquela semana. Ainda vai acontecer. |
| `Delivery Rescheduled for WEEK OF 11/16/2026` | sem alteração | A entrega foi remarcada para outra semana. |
| `Delivery Appointment Canceled` | sem alteração | O agendamento foi cancelado. Um novo costuma seguir; se não vier, pergunte à loja ou à MWD. |
| `Arrived at Delivery Location` | Saiu para entrega | A equipe está no seu endereço. |
| `Delivery Completed, No Exceptions` | Entregue | Entregue, sem problemas anotados (veja sobre avarias abaixo). |

A página da MWD escreve o hub como `Metro-<Warehouse>-Hub`, deixando o nome em branco; o Peek mostra `Metro-Hub`. Nenhuma linha conhecida pelo Peek diz "out for delivery": no histórico, a primeira linha do dia da entrega é `Arrived at Delivery Location`, quando a equipe já chegou à sua porta.

## Entrega da MWD: agendamento, nível de serviço e equipe

**O agendamento.** A MWD informa que os clientes reservam uma janela de entrega por autoagendamento e recebem lembretes automáticos. No dia da entrega, um link de rastreamento ao vivo mostra a localização da equipe e a previsão de chegada. A página de rastreamento também mostra a janela agendada e o comprovante de entrega.

**O que a equipe faz.** Depende do serviço contratado pela loja. A página do pedido da MWD indica esse nível em "Service Type", e a MWD lista estas opções:

| Nível de serviço | O que a equipe faz |
| --- | --- |
| Full White Glove | Coloca o móvel no cômodo escolhido, faz montagem leve e recolhe toda a embalagem. |
| White Glove (No Assembly) | O mesmo para móveis pré-montados e tapetes, sem montagem. |
| Room of Choice | Leva o item para dentro até o cômodo indicado. Sem montagem. |
| Threshold Delivery | Deixa na primeira área seca da residência, como entrada ou garagem. Sem desembalar nem montar. |
| Doorstep Delivery | Deixa do lado de fora da porta, sem assinatura, para envios mais leves. |
| Curbside Delivery | Deixa na calçada ou na entrada da garagem. O restante fica por sua conta. |

Montagem ou retirada de embalagens que não constem no seu nível de serviço devem ser tratadas com a loja que vendeu o serviço.

**Ausente em casa.** As páginas da MWD não explicam como reagendar um compromisso perdido, então, se você não puder estar presente, contate a MWD ou a loja antes do dia. Os termos da MWD tratam entregas recusadas ou frustradas por culpa do remetente ou do destinatário: a MWD passa a guardar o item como armazém e tenta avisar o remetente ou o destinatário por telefone ou meio eletrônico. Taxas de armazenagem podem começar no dia útil seguinte. Sem instruções em 48 horas, a MWD envia um segundo aviso final; sem resposta em até 10 dias após esse aviso, a MWD pode levar o item a leilão público. Veja mais em [entregas sem sucesso](guide:missed-delivery).

## Entrega da MWD danificada, atrasada ou extraviada

**Danificada.** Confira cada peça antes de a equipe ir embora. Os termos de transporte da MWD, presentes no portal de clientes, estabelecem prazo de 72 horas após a entrega para reclamação por escrito de perda ou dano, permitindo que a MWD repare ou substitua o item. Sem contrato escrito em sentido contrário, a responsabilidade da MWD tem teto de US$ 500 por remessa, salvo se o remetente declarou valor maior por escrito e pagou pela opção Enhanced Valuation da MWD. A MWD não se responsabiliza por danos ocultos em item embalado pelo remetente, salvo se a embalagem apresentar sinais de mau manuseio. A cliente da MWD é a loja, então avise-a imediatamente. Veja mais em [encomendas danificadas](guide:damaged-parcel).

**Atrasada.** Enquanto o histórico parar em `Pickup scheduled for`, a MWD ainda não coletou seu item. A FTC considera um pedido enviado apenas depois de entregue à transportadora. Pela Mail, Internet, or Telephone Order Merchandise Rule, um vendedor online, por telefone ou correio que não conseguir enviar no prazo prometido — ou em até 30 dias caso nenhum prazo tenha sido informado — deve pedir seu consentimento para o atraso, e o aviso deve informar que você pode cancelar e receber reembolso integral e rápido. Dias sem novidades depois da coleta? Veja [rastreamento que não atualiza](guide:tracking-not-updating).

**Extraviada ou entregue mas não recebida.** Os mesmos termos dão 30 dias, após decorrido um prazo razoável para entrega, para reclamação escrita por não entrega. Se a MWD negar uma reclamação por escrito, qualquer ação judicial deve ser proposta em até seis meses. Consulte a loja e a MWD, e veja [consta como entregue, mas não recebi](guide:delivered-not-received) e [encomendas perdidas](guide:lost-parcel).

## Contato e telefone da MWD

Na [página de contato da MWD](https://www.gomwd.com/contact-us):

- **Linha de suporte:** (800) 300-7417. A MWD diz que a equipe atende de segunda a sexta, sem informar horários.
- **E-mail:** comments@gomwd.com, para dúvidas gerais.
- **Escritório corporativo:** 310 Ramco Street, Suite 150, West Sacramento, CA 95691. A sede da MWD fica em Perth Amboy, Nova Jersey, onde a empresa começou.

A rota "Info About My Order" na página de contato destina-se a clientes corporativos, ou seja, às empresas que enviam com a MWD: a loja que vendeu o item pode resolver o problema junto à equipe de sucesso do cliente da MWD.

## Rastreie um pedido da MWD com o Peek

O [Peek](/) não consegue identificar a MWD só pelo código: doze dígitos servem para muitas transportadoras ([por que tamanhos se sobrepõem](guide:tracking-number-formats)). Cole-o mesmo assim: o Peek acompanha mais de 5.500 transportadoras. Ele consulta as transportadoras cujos códigos têm esse formato e mostra "Metropolitan Warehouse & Delivery está com esta encomenda." quando a MWD reconhece o código. Nos EUA, a MWD está entre as primeiras consultadas; em outros países, o Peek consulta a MWD somente depois que todas as demais prováveis não encontram o código. Digite o código no campo desta página para o Peek consultar a MWD primeiro, onde quer que você esteja. Você também pode escolher Metropolitan Warehouse & Delivery em "Trocar" ao adicionar a encomenda, ou em "Trocar transportadora" em uma encomenda já adicionada (pesquisar "MWD" também encontra). Espaços não atrapalham. Cole o código em si: o Peek não tem regra para links da MWD.

O Peek lê o próprio rastreador da MWD: o status, o histórico nas palavras da MWD, a cidade e o estado de cada linha no mapa e o peso. Ele exibe cada horário no fuso horário do seu aparelho. O Peek omite sua cidade e código postal, as referências de pedido e cliente, o número PRO de transportadora parceira, a quantidade e o volume dos itens e as etapas visuais que a MWD desenha acima do histórico. Ele não mostra data prevista de entrega, comprovante de entrega nem rastreamento ao vivo da equipe, e não acompanha transportadora parceira.

Enquanto você está com a encomenda aberta no Peek, ou no dia da entrega com as notificações ativadas, o Peek verifica até a cada 10 minutos; assim que a MWD exibe `Arrived at Delivery Location`, a cada 2 minutos a partir das 6h no horário local enquanto o próprio rastreador da MWD responder. Caso contrário, o Peek verifica de hora em hora. Depois de 12 horas apenas em "Etiqueta criada" ou "Recebida pela transportadora", ou dois dias sem novidades, verifica de hora em hora, e a cada 6 horas após sete dias em "Etiqueta criada". Quando o rastreador da MWD não responde e o Peek acompanha o pacote só por serviços de rastreamento, verifica de hora em hora, a cada 3 horas após um dia sem movimento e até a cada 15 minutos no dia em que sai para entrega. Quando as notificações da encomenda estão desativadas e ninguém abriu o Peek nem o link dela na última hora, o Peek a verifica a cada 6 horas, mesmo quando saiu para entrega.

Quando a leitura mais recente tem quatro dias e a encomenda continua em "Etiqueta criada", "Recebida pela transportadora" ou "Em trânsito", o Peek destaca o dia daquela leitura, como "Sem atualizações desde Seg 12 Out". A página da encomenda mostra então "É comum uma encomenda ficar sem atualizações em voos longos, na alfândega ou no fim de semana.", com o link "Pedir ajuda a Metropolitan Warehouse & Delivery" para a página de contato da MWD. Depois de três semanas sem nova leitura, exibe "Nada de novo há mais de três semanas. Se a encomenda ainda não chegou, fale com o vendedor."

O Peek pode notificar você em "Cada movimentação", "Etapas importantes" ou "Só a entrega", que na MWD começa em `Arrived at Delivery Location`. O Peek não pode agendar ou alterar a entrega, abrir reclamação nem contatar a MWD ou a loja por você.

## Perguntas sobre o rastreamento Metropolitan Warehouse

### O que é a Metropolitan Warehouse & Delivery?

Uma transportadora familiar de móveis e armazenagem sediada em Perth Amboy, Nova Jersey, desde 1989. Lojas, marcas de móveis e designers a contratam para entregas residenciais; você não faz a contratação diretamente.

### O que significa "Delivery Scheduled for WEEK OF"?

A MWD planejou sua entrega para a semana daquela data. Ela ainda vai acontecer: o dia exato e a janela vêm com seu agendamento. `Delivery Rescheduled for WEEK OF` significa que passou para outra semana.

### A Metropolitan Warehouse monta móveis?

Apenas no serviço Full White Glove, que inclui montagem leve e retirada das embalagens. Os outros níveis, incluindo White Glove (No Assembly), não incluem montagem. A página do pedido da MWD mostra o seu nível em "Service Type".

### Como reagendar minha entrega da Metropolitan Warehouse?

As páginas da MWD descrevem a marcação da janela pelo autoagendamento, mas não como alterá-la. Ligue para a linha de suporte da MWD, (800) 300-7417, de segunda a sexta, ou pergunte à loja.

### Qual o prazo para relatar avarias à MWD?

Os termos de transporte da MWD, no portal de clientes, estabelecem 72 horas após a entrega para reclamação por escrito de perda ou dano. Como a cliente da MWD é a loja, avise-a imediatamente também.

:::sources
- [Metropolitan Warehouse & Delivery: Home](https://www.gomwd.com/) – desde 1989, para quem entrega, linha de suporte, endereço
- [MWD: About Us](https://www.gomwd.com/about-metropolitan) – empresa familiar, sede em Perth Amboy, 48 estados contíguos
- [MWD: Track a Shipment](https://www.gomwd.com/track-a-shipment) – onde rastrear, janela de agendamento, comprovante de entrega
- [MWD: Track Your Order](https://main.gomwd.com/client/wixtrackorder) – o rastreador: um campo de 12 dígitos, mensagem de erro, captcha
- [MWD: White Glove Delivery](https://www.gomwd.com/services/white-glove-delivery) – níveis de serviço, autoagendamento, lembretes, link de rastreamento ao vivo
- [MWD: Services](https://www.gomwd.com/services) – Doorstep Delivery, links de rastreamento ao vivo no dia da entrega, páginas de rastreamento com marca própria
- [MWD: Contact Us](https://www.gomwd.com/contact-us) – linha de suporte, segunda a sexta, e-mail, escritório corporativo, rota de pedidos para clientes
- [MWD: Terms & Conditions](https://sso.gomwd.com/Account/TermsandConditions) – termos de transporte: reclamações de perda ou dano em 72 horas, reparo ou substituição, limite de US$ 500 e Enhanced Valuation, dano oculto, reclamações de não entrega em 30 dias, seis meses para ação judicial, armazenagem e leilão público após entrega frustrada
- [FTC: Business Guide to the Mail, Internet, or Telephone Order Merchandise Rule](https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule) – envio, 30 dias, consentimento para atraso, cancelamento com reembolso
- [Universal Parcel Scraper: Metropolitan Warehouse & Delivery](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/metropolitan-warehouse) – formato do código, mensagem de código desconhecido, campos da página do pedido, status e etapas, o que o Peek mantém
:::
